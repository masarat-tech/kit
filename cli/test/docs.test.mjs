import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, existsSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { execFileSync } from 'node:child_process';
import { EXPORTS_END, EXPORTS_START, exportsOf, renderCatalog, withExports } from '../lib/docs.mjs';
import rawConfig from '../kit.config.mjs';
import { resolveConfig } from '../lib/frameworks.mjs';

const config = resolveConfig(rawConfig, 'vue');

const home = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const coreDir = resolve(home, config.core.dir);
const tmp = () => mkdtempSync(join(tmpdir(), 'kit-docs-'));
const write = (root, file, text) => {
  mkdirSync(dirname(join(root, file)), { recursive: true });
  writeFileSync(join(root, file), text);
};

test('exportsOf follows export * and export { } from, and tells values from types', () => {
  const root = tmp();
  write(root, 'lib/x/index.ts', "export * from './a';\nexport { b, type B as Bee } from './b';\nexport type { C } from './c';\n");
  write(root, 'lib/x/a.ts', 'export function a() {}\nexport const a2 = 1;\nexport interface A {}\nexport type A2 = string;\n');
  const found = exportsOf(root, 'lib/x/index.ts');
  assert.deepEqual([...found.values].sort(), ['a', 'a2', 'b']);
  assert.deepEqual([...found.types].sort(), ['A', 'A2', 'Bee', 'C']);
});

test('the catalog lists every item once, marks backend bindings and core items', () => {
  const registry = JSON.parse(readFileSync(join(home, 'registry', 'vue.json'), 'utf8'));
  const catalog = renderCatalog(registry);
  for (const item of registry.items) assert.equal(catalog.split(`\n| \`${item.name}\``).length - 1, 1, item.name);
  assert.match(catalog, /\| `lib\/api` \* \|/);
  assert.match(catalog, /\| `utils\/format` \*\*core\*\* \|/);
});

test('withExports replaces only the generated block', () => {
  const readme = `# Title\n\n${EXPORTS_START}\nold\n${EXPORTS_END}\n\n## After\n`;
  assert.equal(withExports(readme, 'new'), `# Title\n\n${EXPORTS_START}\n\nnew\n\n${EXPORTS_END}\n\n## After\n`);
  assert.throws(() => withExports('# no markers', 'x'), /needs the markers/);
});

/** Each ```ts block of the core README with `expr; // → value` lines, as a module that checks them. */
function runnableBlocks(readme) {
  const pkg = JSON.parse(readFileSync(join(coreDir, 'package.json'), 'utf8'));
  return [...readme.matchAll(/```ts\n([\s\S]*?)```/g)]
    .map((m) => m[1])
    .filter((code) => code.includes('// →'))
    .map((code) =>
      [
        "import assert from 'node:assert/strict';",
        ...code.split('\n').map((line) => {
          const imported = /from '@masarat-tech\/kit-core\/([^']+)'/.exec(line);
          if (imported) return line.replace(imported[0], `from '${pathToFileURL(join(coreDir, pkg.exports[`./${imported[1]}`].import)).href}'`);
          const example = /^(.+?);\s*\/\/ → (.+)$/.exec(line);
          return example ? `assert.deepEqual(${example[1]}, ${example[2]}, ${JSON.stringify(example[1])});` : line;
        }),
      ].join('\n')
    );
}

test('every example in the core README gives the result it shows', { skip: !existsSync(join(coreDir, 'dist')) && 'core/dist not built' }, () => {
  const blocks = runnableBlocks(readFileSync(join(coreDir, 'README.md'), 'utf8'));
  assert.ok(blocks.length >= 4, 'the README has runnable examples');
  // Inside core/ so `yup` and the other peers resolve from its node_modules.
  const file = join(coreDir, '.readme-example.mjs');
  try {
    for (const block of blocks) {
      writeFileSync(file, block);
      execFileSync('node', [file], { cwd: coreDir, stdio: 'pipe' });
    }
  } finally {
    rmSync(file, { force: true });
  }
});
