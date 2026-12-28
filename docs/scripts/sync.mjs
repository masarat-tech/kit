// The docs show the real kit, so this installs it with the kit's own CLI, then writes what the pages
// read and must never drift: which files each item copies, and each component's props, events and
// slots. Run by `pnpm dev` and `pnpm build`; everything it writes is git-ignored.
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createChecker } from 'vue-component-meta';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const cli = resolve(root, '../cli/bin/kit.mjs');
// Both kits are shown with live examples: Vue pages mount the Vue components, React pages mount the
// React ones (each kit installed below, as a project would get it).
const registry = JSON.parse(readFileSync(resolve(root, '../cli/registry/vue.json'), 'utf8'));
const reactRegistry = JSON.parse(readFileSync(resolve(root, '../cli/registry/react.json'), 'utf8'));
const kitDir = '.vitepress/kit';
const reactProject = '.vitepress/react-project';
const generated = join(root, '.vitepress/generated');

// 0. The core package the installed items import from (the docs link to ../core), built from the sources `kit build` wrote.
execFileSync('pnpm', ['build'], { cwd: resolve(root, '../core'), stdio: ['ignore', 'ignore', 'inherit'] });

// 1. Every item, as a project would get it. lib/api is copied for its page but never imported here
//    (it reads the app's env).
const items = registry.items.filter((item) => !item.ambient).map((item) => item.name);
execFileSync('node', [cli, 'add', ...items, '--to', '.', '--framework', 'vue', '--src-dir', kitDir, '--overwrite'], { cwd: root, stdio: ['ignore', 'ignore', 'inherit'] });

// 1b. The same for the React kit, as its own little project (its packages are the docs' own).
rmSync(join(root, reactProject), { recursive: true, force: true });
mkdirSync(join(root, reactProject), { recursive: true });
writeFileSync(join(root, reactProject, 'package.json'), '{"name":"react-kit","private":true}\n');
const reactItems = reactRegistry.items.filter((item) => !item.ambient).map((item) => item.name);
execFileSync('node', [cli, 'add', ...reactItems, '--to', reactProject, '--framework', 'react', '--no-install', '--overwrite'], { cwd: root, stdio: ['ignore', 'ignore', 'inherit'] });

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
writeFileSync(join(root, kitDir, 'css/preview.css'), `${css}\n@source "../";\n@source "../../react-project/src";\n@source "../../../examples";\n`);

// 3. Per item: the files it copies, as collapsible code blocks a page includes (one folder per kit).
mkdirSync(join(generated, 'files'), { recursive: true });
mkdirSync(join(generated, 'files-react'), { recursive: true });
writeFileSync(join(generated, 'fonts.json'), JSON.stringify(fonts));
for (const [folder, items, source] of [['files', registry.items, kitDir], ['files-react', reactRegistry.items, `${reactProject}/src`]]) {
  for (const item of items) {
    const blocks = item.files.map((file) => `::: details src/${file}\n\n<<< @/${source}/${file}\n\n:::\n`);
    writeFileSync(join(generated, folder, `${item.name.replace(/\//g, '__')}.md`), blocks.join('\n'));
  }
}
// Which items ship in the kit-core package (never copied), per kit.
writeFileSync(join(generated, 'core-items.json'), JSON.stringify({ vue: registry.core.items, react: reactRegistry.core.items }));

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

// 5. The React side of the props tables, then the React copy of every page and the guides.
await import('./react-api.mjs');
(await import('./pages.mjs')).writePages();
