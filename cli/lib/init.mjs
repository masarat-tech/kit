// `kit init`: the project setup the kit's components rely on and `add` does not touch. Each step
// patches a file of the Vite + Vue or Vite + React scaffold when it has the expected shape, leaves it alone when
// the step is already done, and otherwise returns the snippet to paste (never a guess).
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const read = (file) => readFileSync(file, 'utf8');

const result = (file, status, note, snippet) => ({ file, status, note, ...(snippet ? { snippet } : {}) });

/** The line end style of a text: `;` after statements or not. */
const usesSemicolons = (text) => /^import .*;\s*$/m.test(text);

// What differs per framework: the Vite plugin, the entry files and the scaffold's own stylesheet.
const SETUP = {
  vue: { plugin: 'vue()', entries: ['main.ts', 'main.js'], entry: 'main.ts', scaffoldCss: /import\s+['"]\.\/style\.css['"]/, scaffoldName: './style.css' },
  react: { plugin: 'react()', entries: ['main.tsx', 'main.jsx'], entry: 'main.tsx', scaffoldCss: /import\s+['"]\.\/index\.css['"]/, scaffoldName: './index.css' },
};

function patchViteConfig(root, { plugin }) {
  const name = ['vite.config.ts', 'vite.config.mts', 'vite.config.js'].find((file) => existsSync(join(root, file)));
  const snippet = [
    "import tailwindcss from '@tailwindcss/vite'",
    "import { fileURLToPath, URL } from 'node:url'",
    '',
    `plugins: [${plugin}, tailwindcss()],`,
    "resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },",
  ].join('\n');
  if (!name) return result('vite.config.ts', 'manual', 'not found. In your Vite config add:', snippet);

  const path = join(root, name);
  const original = read(path);
  const crlf = original.includes('\r\n');
  let text = original.replace(/\r\n/g, '\n');
  const semi = usesSemicolons(text) ? ';' : '';

  const hasTailwind = /tailwindcss\s*\(/.test(text);
  const hasAlias = /alias\s*:/.test(text) && /['"]@['"]/.test(text);
  if (hasTailwind && hasAlias) return result(name, 'done', 'already has the Tailwind plugin and the @ alias');

  const plugins = /plugins:\s*\[([^\]]*)\]/.exec(text);
  const wrongShape = !/defineConfig\(\s*\{/.test(text) || !plugins || (!hasAlias && /resolve\s*:/.test(text));
  if (wrongShape) return result(name, 'manual', 'has a shape init does not patch. Add:', snippet);

  if (!hasTailwind) {
    const inner = plugins[1].trimEnd();
    text = text.replace(plugins[0], `plugins: [${inner}${inner.trim() ? ', ' : ''}tailwindcss()]`);
  }
  if (!hasAlias) {
    // Right after the plugins property, whether or not it ends with a comma.
    text = text.replace(
      /(plugins:\s*\[[^\]]*\])(,?)/,
      `$1,\n  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } }$2`
    );
  }
  const imports = [];
  if (!hasTailwind && !/@tailwindcss\/vite/.test(text)) imports.push(`import tailwindcss from '@tailwindcss/vite'${semi}`);
  if (!hasAlias && !/fileURLToPath/.test(text.split('export default')[0] ?? '')) {
    imports.push(`import { fileURLToPath, URL } from 'node:url'${semi}`);
  }
  if (imports.length) text = `${imports.join('\n')}\n${text}`;

  writeFileSync(path, crlf ? text.replace(/\n/g, '\r\n') : text);
  return result(name, 'patched', [!hasTailwind && 'Tailwind plugin', !hasAlias && '@ alias'].filter(Boolean).join(' and ') + ' added');
}

function patchTsconfig(root) {
  const name = ['tsconfig.app.json', 'tsconfig.json'].find((file) => {
    if (!existsSync(join(root, file))) return false;
    return /"compilerOptions"/.test(read(join(root, file)));
  });
  const snippet = '"compilerOptions": { "paths": { "@/*": ["./src/*"] } }';
  if (!name) return result('tsconfig.app.json', 'manual', 'no tsconfig with compilerOptions found. Add:', snippet);

  const path = join(root, name);
  const original = read(path);
  if (/["']@\/\*["']/.test(original)) return result(name, 'done', 'already maps @/*');
  if (/"paths"\s*:/.test(original)) return result(name, 'manual', 'has "paths" without @/*. Add to it:', '"@/*": ["./src/*"]');

  const crlf = original.includes('\r\n');
  const text = original
    .replace(/\r\n/g, '\n')
    .replace(/("compilerOptions"\s*:\s*\{)/, '$1\n    "paths": { "@/*": ["./src/*"] },');
  writeFileSync(path, crlf ? text.replace(/\n/g, '\r\n') : text);
  return result(name, 'patched', 'paths for @/* added');
}

function patchMain(root, srcDir, setup) {
  const name = setup.entries.map((file) => join(srcDir, file)).find((file) => existsSync(join(root, file)));
  const line = "import './css/index.css'";
  if (!name) return result(`${srcDir}/${setup.entry}`, 'manual', 'not found. In your entry file add:', `${line};`);

  const path = join(root, name);
  const original = read(path);
  const template = setup.scaffoldCss.test(original)
    ? ` (the Vite template's own import '${setup.scaffoldName}' is still there and restyles the page: remove it)`
    : '';
  if (/css\/index\.css/.test(original)) return result(name, 'done', `already imports css/index.css${template}`);
  if (!existsSync(join(root, srcDir, 'css/index.css'))) {
    return result(name, 'manual', 'install the styles first: kit add css/index. Then add:', `${line};`);
  }

  const crlf = original.includes('\r\n');
  const lines = original.replace(/\r\n/g, '\n').split('\n');
  const last = lines.reduce((at, l, i) => (/^import\s/.test(l) ? i : at), -1);
  const semi = usesSemicolons(original) ? ';' : '';
  lines.splice(last + 1, 0, `${line}${semi}`);
  const text = lines.join('\n');
  writeFileSync(path, crlf ? text.replace(/\n/g, '\r\n') : text);
  return result(name, 'patched', `imports css/index.css${template}`);
}

/** Runs every step. Idempotent: a second run reports `done` everywhere. */
export function initProject({ targetRoot, srcDir = 'src', framework = 'vue' }) {
  const setup = SETUP[framework];
  return [patchViteConfig(targetRoot, setup), patchTsconfig(targetRoot), patchMain(targetRoot, srcDir, setup)];
}
