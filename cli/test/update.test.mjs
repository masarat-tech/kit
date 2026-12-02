import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { buildRegistry } from '../lib/buildRegistry.mjs';
import { applyInstall, planInstall } from '../lib/install.mjs';
import { hashText, readLock } from '../lib/lock.mjs';
import { applyUpdate, planUpdate } from '../lib/update.mjs';

const tmp = () => mkdtempSync(join(tmpdir(), 'kit-update-'));
const write = (root, file, text) => {
  mkdirSync(dirname(join(root, file)), { recursive: true });
  writeFileSync(join(root, file), text);
};
const read = (root, file) => readFileSync(join(root, file), 'utf8');

/** Installs utils/format (two files) and utils/other from a v1 source, then the source moves to v2. */
function setup() {
  const source = tmp();
  write(source, 'utils/format/index.ts', "export * from './number';\n");
  write(source, 'utils/format/number.ts', 'export const n = 1;\n');
  write(source, 'utils/other.ts', 'export const other = 1;\n');
  const target = tmp();
  write(target, 'package.json', '{}');
  const v1 = buildRegistry({ sourceRoot: source, app: [] }).registry;
  applyInstall(planInstall({ registry: v1, names: ['utils/format'], sourceRoot: source, targetRoot: target }), { sourceRoot: source, targetRoot: target });

  // v2: both format files change and the folder gains a file; utils/other was never installed
  write(source, 'utils/format/index.ts', "export * from './number';\nexport * from './date';\n");
  write(source, 'utils/format/number.ts', 'export const n = 2;\n');
  write(source, 'utils/format/date.ts', 'export const d = 2;\n');
  write(source, 'utils/other.ts', 'export const other = 2;\n');
  const v2 = buildRegistry({ sourceRoot: source, app: [] }).registry;
  return { source, target, v2 };
}

test('update replaces the files you did not edit, keeps the ones you did, and adds new files', () => {
  const { source, target, v2 } = setup();
  write(target, 'src/utils/format/number.ts', 'export const n = 1; // mine\n');

  const update = planUpdate({ registry: v2, sourceRoot: source, targetRoot: target });
  assert.deepEqual(update.names, ['utils/format'], 'only installed items, not utils/other');
  assert.deepEqual(update.outdated.map((e) => e.file), ['utils/format/index.ts']);
  assert.deepEqual(update.edited.map((e) => e.file), ['utils/format/number.ts']);
  assert.deepEqual(update.added.map((e) => e.file), ['utils/format/date.ts']);

  applyUpdate(update, { registry: v2, sourceRoot: source, targetRoot: target });
  assert.equal(read(target, 'src/utils/format/index.ts'), read(source, 'utils/format/index.ts'));
  assert.equal(read(target, 'src/utils/format/number.ts'), 'export const n = 1; // mine\n');
  assert.ok(existsSync(join(target, 'src/utils/format/date.ts')));
  assert.equal(existsSync(join(target, 'src/utils/other.ts')), false);

  const lock = readLock(target);
  assert.equal(lock.files['utils/format/index.ts'], hashText(read(source, 'utils/format/index.ts')), 'the lock follows the new copy');
  assert.equal(lock.files['utils/format/number.ts'], hashText('export const n = 1;\n'), 'your file keeps the hash of what the kit installed');
});

test('update stays out of an edited file on later runs too', () => {
  const { source, target, v2 } = setup();
  write(target, 'src/utils/format/number.ts', 'export const n = 1; // mine\n');
  applyUpdate(planUpdate({ registry: v2, sourceRoot: source, targetRoot: target }), { registry: v2, sourceRoot: source, targetRoot: target });

  const again = planUpdate({ registry: v2, sourceRoot: source, targetRoot: target });
  assert.deepEqual(again.outdated, []);
  assert.deepEqual(again.edited.map((e) => e.file), ['utils/format/number.ts']);
});

test('a dry run writes nothing', () => {
  const { source, target, v2 } = setup();
  const before = read(target, 'kit.lock.json');
  applyUpdate(planUpdate({ registry: v2, sourceRoot: source, targetRoot: target }), { registry: v2, sourceRoot: source, targetRoot: target, dryRun: true });

  assert.equal(read(target, 'src/utils/format/number.ts'), 'export const n = 1;\n');
  assert.equal(existsSync(join(target, 'src/utils/format/date.ts')), false);
  assert.equal(read(target, 'kit.lock.json'), before);
});
