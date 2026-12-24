// The docs show the real kit, so this installs it with the kit's own CLI, then writes what the pages
// read and must never drift: which files each item copies, and each component's props, events and
// slots. Run by `pnpm dev` and `pnpm build`; everything it writes is git-ignored.
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createChecker } from 'vue-component-meta';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const cli = resolve(root, '../cli/bin/kit.mjs');
// The docs show the Vue kit; the React kit has the same pieces and is documented in the text.
const registry = JSON.parse(readFileSync(resolve(root, '../cli/registry/vue.json'), 'utf8'));
const kitDir = '.vitepress/kit';
const generated = join(root, '.vitepress/generated');

// 0. The core package the installed items import from (the docs link to ../core), built from the sources `kit build` wrote.
execFileSync('pnpm', ['build'], { cwd: resolve(root, '../core'), stdio: ['ignore', 'ignore', 'inherit'] });

// 1. Every item, as a project would get it. lib/api is copied for its page but never imported here
//    (it reads the app's env).
const items = registry.items.filter((item) => !item.ambient).map((item) => item.name);
execFileSync('node', [cli, 'add', ...items, '--to', '.', '--framework', 'vue', '--src-dir', kitDir, '--overwrite'], { cwd: root, stdio: ['ignore', 'ignore', 'inherit'] });

// 2. The kit stylesheet as an app gets it, with Tailwind's base reset (preflight) scoped to the
//    previews and to what kit components open on <body> (dialogs, dropdowns), so VitePress keeps its own.
const preflight = readFileSync(join(root, 'node_modules/tailwindcss/preflight.css'), 'utf8').replace(/html,\s*:host/, ':scope');
writeFileSync(join(root, kitDir, 'css/preflight.css'), `@scope (.kit-preview, body > :not(#app)) {\n${preflight}\n}\n`);
// Its web fonts become <link> tags (generated/fonts.json, read by the config): bundled, an @import
// lands mid-file and browsers ignore it.
const fonts = [];
const css = readFileSync(join(root, kitDir, 'css/index.css'), 'utf8')
  .replace(/@import url\('(https:\/\/fonts[^']*)'\);?\r?\n/g, (_, url) => (fonts.push(url), ''))
  .replace(
    "@import 'tailwindcss';",
    "@import 'tailwindcss/theme.css' layer(theme);\n@import './preflight.css' layer(base);\n@import 'tailwindcss/utilities.css' layer(utilities);"
  );
// The kit folder is git-ignored, and Tailwind skips ignored folders unless told to scan them.
writeFileSync(join(root, kitDir, 'css/preview.css'), `${css}\n@source "../";\n@source "../../../examples";\n`);

// 3. Per item: the files it copies, as collapsible code blocks a page includes.
mkdirSync(join(generated, 'files'), { recursive: true });
writeFileSync(join(generated, 'fonts.json'), JSON.stringify(fonts));
for (const item of registry.items) {
  const blocks = item.files.map((file) => `::: details src/${file}\n\n<<< @/${kitDir}/${file}\n\n:::\n`);
  writeFileSync(join(generated, 'files', `${item.name.replace(/\//g, '__')}.md`), blocks.join('\n'));
}
writeFileSync(join(generated, 'items.json'), JSON.stringify(Object.fromEntries(registry.items.map((i) => [i.name, { description: i.description, files: i.files, packages: i.dependencies, needs: i.registryDependencies }]))));

// 4. Props, events and slots of every component, read from the code with vue-component-meta.
const components = join(root, kitDir, 'components');
const vueFiles = (dir) => readdirSync(dir).flatMap((name) => (statSync(join(dir, name)).isDirectory() ? vueFiles(join(dir, name)) : name.endsWith('.vue') ? [join(dir, name)] : []));
const checker = createChecker(join(root, 'tsconfig.json'), { forceUseTs: true, printer: { newLine: 1 } });
const api = {};
for (const file of vueFiles(components)) {
  const meta = checker.getComponentMeta(file);
  api[relative(components, file)] = {
    props: meta.props
      .filter((p) => !p.global)
      .map((p) => ({ name: p.name, type: p.type.replace(/\s*\|\s*undefined$/, ''), required: p.required, default: p.default ?? '', description: p.description ?? '' })),
    events: meta.events.map((e) => ({ name: e.name, type: e.type, description: e.description ?? '' })),
    slots: meta.slots.map((s) => ({ name: s.name, type: s.type, description: s.description ?? '' })),
  };
}
writeFileSync(join(generated, 'api.json'), JSON.stringify(api));
console.log(`docs: ${items.length} kit items installed, ${Object.keys(api).length} component APIs read`);

// 5. The React pages, written from the React starter (code only, no live previews).
await import('./react-pages.mjs');
