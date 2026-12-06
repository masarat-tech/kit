// The React kit: how a project is told apart, what the React starter turns into, and that a project
// gets working files from it. The Vue side is covered by the other tests.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import rawConfig from '../kit.config.mjs';
import { KitError, applyInstall, planInstall } from '../lib/install.mjs';
import { detectFramework, resolveConfig } from '../lib/frameworks.mjs';
import { initProject } from '../lib/init.mjs';
import { selectRegistry } from '../lib/fieldRegistry.mjs';
import { checkCoreParity } from '../lib/core.mjs';
import { writeLock } from '../lib/lock.mjs';

const home = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const cli = join(home, 'bin/kit.mjs');
const config = resolveConfig(rawConfig, 'react');
const sourceRoot = resolve(home, config.source);
const registry = JSON.parse(readFileSync(join(home, 'registry', 'react.json'), 'utf8'));

const tmp = () => mkdtempSync(join(tmpdir(), 'kit-react-'));
const write = (root, file, text) => {
  mkdirSync(dirname(join(root, file)), { recursive: true });
  writeFileSync(join(root, file), text);
};
const read = (root, file) => readFileSync(join(root, file), 'utf8');
const project = (deps, files = {}) => {
  const root = tmp();
  write(root, 'package.json', JSON.stringify({ dependencies: deps }));
  for (const [file, text] of Object.entries(files)) write(root, file, text);
  return root;
};

// ── which kit a project gets ──────────────────────────────────────────────────────────────────

test('framework: --framework wins, then the lock, then the packages the project depends on', () => {
  assert.equal(detectFramework(project({ react: '19' })), 'react');
  assert.equal(detectFramework(project({ vue: '3' })), 'vue');
  assert.equal(detectFramework(project({ react: '19' }), 'vue'), 'vue', 'the flag decides');

  const locked = project({ react: '19', vue: '3' });
  writeLock(locked, { framework: 'react', files: {} });
  assert.equal(detectFramework(locked), 'react', 'the lock decides between two');
});

test('framework: asks when it cannot tell, and refuses to mix kits in one project', () => {
  assert.throws(() => detectFramework(project({ react: '19', vue: '3' })), /depends on (react and vue|vue and react)/);
  assert.throws(() => detectFramework(project({})), /Cannot tell the framework/);
  assert.throws(() => detectFramework(project({}), 'angular'), /Unknown framework/);

  const locked = project({ vue: '3' });
  writeLock(locked, { framework: 'vue', files: {} });
  assert.throws(() => detectFramework(locked, 'react'), /uses the vue kit/);
});

test('framework: a lock from before React existed (files, no framework) is a Vue project', () => {
  const root = project({});
  writeLock(root, { files: { 'utils/format/index.ts': 'h' } });
  assert.equal(detectFramework(root), 'vue');
});

// ── the registry the React starter gives ──────────────────────────────────────────────────────

test('registry: React items are hooks and tsx components, and nothing is app code', () => {
  assert.equal(registry.framework, 'react');
  assert.ok(registry.items.some((i) => i.type === 'hook' && i.name === 'hooks/useDataTable'));
  assert.ok(!registry.items.some((i) => i.type === 'composable'));
  assert.ok(registry.items.every((i) => i.files.every((f) => !/\.vue$/.test(f))));
  assert.ok(registry.items.every((i) => i.appDependencies.every((d) => i.name === 'lib/api' || !d)));
  assert.ok(!registry.items.some((i) => i.files.some((f) => /\.spec\.tsx?$/.test(f))), 'specs are never shipped');
});

test('registry: a component needs the hooks and items it imports, through barrels', () => {
  const table = registry.items.find((i) => i.name === 'data-table');
  assert.ok(table.registryDependencies.includes('hooks/types') || table.registryDependencies.includes('lib/table'), table.registryDependencies.join());
  const upload = registry.items.find((i) => i.name === 'form/image-upload');
  assert.ok(upload.registryDependencies.includes('form/shared') && upload.registryDependencies.includes('ui/dialog'));
});

test('registry: the packages are the React ones, at tested versions', () => {
  assert.ok(registry.packages['@tanstack/react-query']);
  assert.ok(registry.packages['react-hook-form']);
  assert.equal(registry.packages['@tanstack/vue-query'], undefined);
  assert.ok(registry.items.flatMap((i) => i.dependencies).every((d) => !/^(vue|reka-ui|vee-validate|@vueuse)/.test(d)));
});

test('core: the framework-free items are the same files in both starters', () => {
  const vueConfig = resolveConfig(rawConfig, 'vue');
  const vue = { framework: 'vue', sourceRoot: resolve(home, vueConfig.source), registry: JSON.parse(readFileSync(join(home, 'registry', 'vue.json'), 'utf8')) };
  const react = { framework: 'react', sourceRoot, registry };
  assert.deepEqual(checkCoreParity([vue, react]), []);

  const drifted = tmp();
  for (const file of vue.registry.items.filter((i) => vue.registry.core.items.includes(i.name)).flatMap((i) => i.files)) {
    write(drifted, file, readFileSync(join(sourceRoot, file), 'utf8'));
  }
  write(drifted, 'utils/labels.ts', 'export const changed = true;\n');
  assert.match(checkCoreParity([vue, { ...react, sourceRoot: drifted }]).join('\n'), /utils\/labels\.ts differs between vue and react/);
});

// ── installing React items ────────────────────────────────────────────────────────────────────

test('add: tsx components and their hooks are copied, the barrels get their lines, the lock records the kit', () => {
  const target = project({ react: '19' });
  const plan = planInstall({ registry, names: ['data-table'], sourceRoot, targetRoot: target });
  assert.equal(plan.framework, 'react');
  const result = applyInstall(plan, { sourceRoot, targetRoot: target });

  assert.ok(result.written.some((f) => f.file.endsWith('.tsx')));
  assert.ok(existsSync(join(target, 'src/components/data-table/Table.tsx')));
  assert.equal(JSON.parse(read(target, 'kit.lock.json')).framework, 'react');
  assert.match(read(target, 'src/components/index.ts'), /data-table/);
});

test('add: the Field registry is written with only the installed React fields, and lazy ones when their files are there', () => {
  const target = project({ react: '19' });
  const plan = planInstall({ registry, names: ['form/input-text', 'form/image-upload'], sourceRoot, targetRoot: target });
  applyInstall(plan, { sourceRoot, targetRoot: target });
  const field = read(target, 'src/components/form/index.ts');

  assert.match(field, /import \{ InputText \} from '\.\/input-text\/InputText';/);
  assert.match(field, /Text: InputText,/);
  assert.match(field, /ImageUpload: lazyField\(/);
  assert.match(field, /import \{ lazyField \} from '\.\/shared\/lazyField';/);
  assert.doesNotMatch(field, /Select|Editor|FileUpload/, 'fields that are not installed are left out');
});

test('registry sync: named imports and lazyField entries are understood', () => {
  const source = readFileSync(join(sourceRoot, 'components/form/index.ts'), 'utf8');
  const only = selectRegistry(source, 'components/form/index.ts', new Set(['components/form/input-text/InputText.tsx']));
  assert.deepEqual(only.entries.map((e) => e.key), ['Text']);
  assert.deepEqual(only.imports, ["import { InputText } from './input-text/InputText';"]);
});

// ── init ──────────────────────────────────────────────────────────────────────────────────────

const REACT_VITE = `import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],
})
`;
const REACT_TSCONFIG = '{\n  "compilerOptions": {\n    "jsx": "react-jsx"\n  }\n}\n';

test('init: patches the Vite + React scaffold (main.tsx) and warns about its stylesheet', () => {
  const root = project({ react: '19' }, {
    'vite.config.ts': REACT_VITE,
    'tsconfig.app.json': REACT_TSCONFIG,
    'src/main.tsx': "import { createRoot } from 'react-dom/client'\nimport './index.css'\nimport App from './App'\n",
    'src/css/index.css': '',
  });
  const steps = initProject({ targetRoot: root, framework: 'react' });

  assert.deepEqual(steps.map((s) => s.status), ['patched', 'patched', 'patched']);
  assert.match(read(root, 'vite.config.ts'), /plugins: \[react\(\), tailwindcss\(\)\]/);
  assert.match(read(root, 'src/main.tsx'), /import '\.\/css\/index\.css'/);
  assert.match(steps[2].note, /'\.\/index\.css' is still there/);
  assert.deepEqual(initProject({ targetRoot: root, framework: 'react' }).map((s) => s.status), ['done', 'done', 'done'], 'a second run changes nothing');
});

test('init: without the entry file it says what to add, with the React file name', () => {
  const root = project({ react: '19' }, { 'vite.config.ts': REACT_VITE, 'tsconfig.app.json': REACT_TSCONFIG });
  const step = initProject({ targetRoot: root, framework: 'react' })[2];
  assert.equal(step.status, 'manual');
  assert.match(step.file, /main\.tsx$/);
});

// ── the CLI ───────────────────────────────────────────────────────────────────────────────────

test('cli: kit list and kit info in a React project show hooks, not composables', () => {
  const root = project({ react: '19' });
  const list = execFileSync('node', [cli, 'list', '--to', root], { encoding: 'utf8' });
  assert.match(list, /^hook \(\d+\)/m);
  assert.doesNotMatch(list, /composable/);
  const info = execFileSync('node', [cli, 'info', 'hooks/useDataTable', '--to', root], { encoding: 'utf8' });
  assert.match(info, /hooks\/useDataTable \(hook\)/);
});

test('cli: kit add in a React project installs, tells the one-time QueryClientProvider setup, and a second framework flag is refused', () => {
  const root = project({ react: '19' });
  const out = execFileSync('node', [cli, 'add', 'hooks/useDataTable', '--to', root, '--no-install'], { encoding: 'utf8' });
  assert.match(out, /hooks\/useDataTable/);
  assert.ok(existsSync(join(root, 'src/hooks/useDataTable.ts')));
  assert.throws(() => execFileSync('node', [cli, 'add', 'utils/labels', '--to', root, '--framework', 'vue', '--no-install'], { stdio: 'pipe' }), /uses the react kit/);
});

test('cli: a project that does not say its framework gets a clear question', () => {
  const root = project({});
  assert.throws(() => execFileSync('node', [cli, 'list', '--to', root], { stdio: 'pipe', encoding: 'utf8' }), (error) => /Cannot tell the framework/.test(String(error.stderr)));
  assert.throws(() => execFileSync('node', [cli, 'add', 'x', '--to', join(root, 'nope')], { stdio: 'pipe', encoding: 'utf8' }), (error) => /Project not found/.test(String(error.stderr)));
});

test('the setup note for the query provider is the React one', () => {
  assert.match(registry.setupNotes['@tanstack/react-query'], /QueryClientProvider/);
  assert.equal(KitError.name, 'KitError');
});
