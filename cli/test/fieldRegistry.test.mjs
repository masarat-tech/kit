import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { selectRegistry, syncRegistry } from '../lib/fieldRegistry.mjs';

const SOURCE = `export * from './types';
export * from './steps';

import { defineAsyncComponent } from 'vue';
import InputText from './input-text/InputText.vue';
import Select from './select/Select.vue';
import FileSkeleton from './file-upload/FileSkeleton.vue';

// ── Primary fields ────
export const Field = {
  Text: InputText,
  Select: Select,

  // ── Heavy ────
  FileUpload: defineAsyncComponent({
    loader: () => import('./file-upload/FileUpload.vue'),
    loadingComponent: FileSkeleton,
    delay: 0,
  }),
};
`;

const tmp = () => mkdtempSync(join(tmpdir(), 'kit-reg-'));
const write = (root, file, text) => {
  mkdirSync(dirname(join(root, file)), { recursive: true });
  writeFileSync(join(root, file), text);
};
const setup = () => {
  const source = tmp();
  write(source, 'components/form/index.ts', SOURCE);
  return { source, target: tmp() };
};
const present = (...files) => ({ has: (path) => files.includes(path) });
const FILE = 'components/form/index.ts';

test('registry: keeps only the entries whose files are present, and the imports they use', () => {
  const picked = selectRegistry(SOURCE, FILE, present('components/form/input-text/InputText.vue', 'components/form/types.ts'));

  assert.deepEqual(picked.entries.map((e) => e.key), ['Text']);
  assert.deepEqual(picked.imports, ["import InputText from './input-text/InputText.vue';"]);
  assert.deepEqual(picked.exports, ["export * from './types';"]);
});

test('registry: an async entry needs its component and its skeleton, and brings the vue import', () => {
  const only = selectRegistry(SOURCE, FILE, present('components/form/file-upload/FileUpload.vue'));
  assert.deepEqual(only.entries, []);

  const both = selectRegistry(SOURCE, FILE, present('components/form/file-upload/FileUpload.vue', 'components/form/file-upload/FileSkeleton.vue'));
  assert.deepEqual(both.entries.map((e) => e.key), ['FileUpload']);
  assert.equal(both.imports[0], "import { defineAsyncComponent } from 'vue';");
  assert.ok(both.imports.includes("import FileSkeleton from './file-upload/FileSkeleton.vue';"));
});

test('registry: an async entry also needs the file its loader imports', () => {
  const skeletonOnly = selectRegistry(SOURCE, FILE, present('components/form/file-upload/FileSkeleton.vue'));

  assert.deepEqual(skeletonOnly.entries, []);
});

test('registry: creates the file, then merges later installs and keeps the project edits', () => {
  const { source, target } = setup();
  const first = syncRegistry({ sourceRoot: source, targetSrc: target, file: FILE, present: present('components/form/input-text/InputText.vue') });
  assert.deepEqual(first, { added: ['Text'], created: true });

  const file = join(target, FILE);
  writeFileSync(file, readFileSync(file, 'utf8').replace('Text: InputText,', 'Text: InputText, // mine'));

  const second = syncRegistry({
    sourceRoot: source,
    targetSrc: target,
    file: FILE,
    present: present('components/form/input-text/InputText.vue', 'components/form/select/Select.vue', 'components/form/steps/index.ts'),
  });
  assert.deepEqual(second, { added: ['Select'], created: false });

  const text = readFileSync(file, 'utf8');
  assert.match(text, /Text: InputText, \/\/ mine/);
  assert.match(text, /Select: Select,/);
  assert.match(text, /^import InputText[^\n]*\nimport Select[^\n]*\n/);
  assert.match(text, /import Select[^\n]*\nexport \* from '\.\/steps';\n/);
  assert.ok(text.indexOf('export * from') < text.indexOf('export const Field'));
});

test('registry: an entry the project wrote in shorthand counts as present', () => {
  const { source, target } = setup();
  const mine = "import Select from './select/Select.vue';\n\nexport const Field = {\n  Select,\n};\n";
  write(target, FILE, mine);

  const result = syncRegistry({ sourceRoot: source, targetSrc: target, file: FILE, present: present('components/form/select/Select.vue') });

  assert.deepEqual(result, { added: [], created: false });
  assert.equal(readFileSync(join(target, FILE), 'utf8'), mine);
});

test('registry: running again changes nothing, and a dry run writes nothing', () => {
  const { source, target } = setup();
  const files = present('components/form/input-text/InputText.vue');

  const dry = syncRegistry({ sourceRoot: source, targetSrc: target, file: FILE, present: files, dryRun: true });
  assert.deepEqual(dry.added, ['Text']);
  assert.equal(existsSync(join(target, FILE)), false);

  syncRegistry({ sourceRoot: source, targetSrc: target, file: FILE, present: files });
  const before = readFileSync(join(target, FILE), 'utf8');
  assert.deepEqual(syncRegistry({ sourceRoot: source, targetSrc: target, file: FILE, present: files }), { added: [], created: false });
  assert.equal(readFileSync(join(target, FILE), 'utf8'), before);
});

test('registry: nothing installed writes nothing; a file with no object is reported', () => {
  const { source, target } = setup();
  assert.deepEqual(syncRegistry({ sourceRoot: source, targetSrc: target, file: FILE, present: present() }), { added: [], created: false });
  assert.equal(existsSync(join(target, FILE)), false);

  write(target, FILE, 'export const other = 1;\n');
  const result = syncRegistry({ sourceRoot: source, targetSrc: target, file: FILE, present: present('components/form/input-text/InputText.vue') });
  assert.equal(result.unmergeable, true);
});

test('registry: keeps the project line endings', () => {
  const { source, target } = setup();
  const files = present('components/form/input-text/InputText.vue', 'components/form/select/Select.vue');
  syncRegistry({ sourceRoot: source, targetSrc: target, file: FILE, present: present('components/form/input-text/InputText.vue') });
  const file = join(target, FILE);
  writeFileSync(file, readFileSync(file, 'utf8').replace(/\n/g, '\r\n'));

  syncRegistry({ sourceRoot: source, targetSrc: target, file: FILE, present: files });
  const text = readFileSync(file, 'utf8');
  assert.equal(text.replace(/\r\n/g, '').includes('\n'), false);
  assert.match(text, /Select: Select,/);
});

test('add: writes the Field registry and exports it from the components barrel', () => {
  const cli = resolve(dirname(fileURLToPath(import.meta.url)), '..', 'bin', 'kit.mjs');
  const target = tmp();
  write(target, 'package.json', '{"dependencies":{}}');

  execFileSync('node', [cli, 'add', '--framework', 'vue', '--no-install', 'form/input-text', '--to', target], { encoding: 'utf8' });
  const registry = readFileSync(join(target, 'src/components/form/index.ts'), 'utf8');
  assert.match(registry, /Text: InputText,/);
  assert.doesNotMatch(registry, /Select/);
  assert.match(readFileSync(join(target, 'src/components/index.ts'), 'utf8'), /export \* from '\.\/form';/);

  const out = execFileSync('node', [cli, 'add', '--framework', 'vue', '--no-install', 'form/select', '--to', target], { encoding: 'utf8' });
  assert.match(out, /Updated src\/components\/form\/index\.ts: Select/);
  assert.match(readFileSync(join(target, 'src/components/form/index.ts'), 'utf8'), /Select: Select,/);
});
