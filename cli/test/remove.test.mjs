import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { buildRegistry } from '../lib/buildRegistry.mjs';
import { applyInstall, planInstall } from '../lib/install.mjs';
import { readLock } from '../lib/lock.mjs';
import { applyRemove, planRemove } from '../lib/remove.mjs';

const tmp = () => mkdtempSync(join(tmpdir(), 'kit-remove-'));
const write = (root, file, text) => {
  mkdirSync(dirname(join(root, file)), { recursive: true });
  writeFileSync(join(root, file), text);
};
const read = (root, file) => readFileSync(join(root, file), 'utf8');

/** Two fields that share form/shared, a composable in a barrel, and a project with all of them. */
function setup() {
  const source = tmp();
  write(source, 'components/form/shared/index.ts', 'export const shell = 1;\n');
  write(source, 'components/form/a/A.vue', "<script setup lang=\"ts\">import { shell } from '@/components/form/shared';</script>\n");
  write(source, 'components/form/b/B.vue', "<script setup lang=\"ts\">import { shell } from '@/components/form/shared';</script>\n");
  write(source, 'components/form/index.ts', "import A from './a/A.vue';\nimport B from './b/B.vue';\n\nexport const Field = {\n  A: A,\n  B: B,\n};\n");
  write(source, 'composables/useX.ts', 'export const useX = () => 1;\n');
  write(source, 'composables/index.ts', "export { useX } from './useX';\n");
  write(source, 'utils/dates.ts', "import dayjs from 'dayjs';\nexport const d = dayjs;\n");
  const { registry } = buildRegistry({ sourceRoot: source, app: [], registries: ['components/form/index.ts'] });
  const target = tmp();
  write(target, 'package.json', '{}');
  const names = ['form/a', 'form/b', 'composables/useX', 'utils/dates'];
  applyInstall(planInstall({ registry, names, sourceRoot: source, targetRoot: target }), { sourceRoot: source, targetRoot: target });
  return { source, target, registry };
}
const remove = ({ source, target, registry }, names, dryRun = false) => {
  const plan = planRemove({ registry, targetRoot: target, names });
  return { plan, result: applyRemove(plan, { registry, sourceRoot: source, targetRoot: target, dryRun }) };
};

test('remove deletes the files, the barrel line and the Field entry; the shared item stays while another needs it', () => {
  const ctx = setup();
  remove(ctx, ['form/b', 'composables/useX']);
  assert.equal(existsSync(join(ctx.target, 'src/components/form/b')), false, 'empty folder removed too');
  assert.ok(existsSync(join(ctx.target, 'src/components/form/shared/index.ts')));
  assert.equal(read(ctx.target, 'src/components/form/index.ts'), "import A from './a/A.vue';\n\nexport const Field = {\n  A: A,\n};\n");
  assert.equal(read(ctx.target, 'src/composables/index.ts'), '');
  assert.equal(readLock(ctx.target).files['components/form/b/B.vue'], undefined);
});

test('an item another installed item needs is refused, with who needs it', () => {
  const ctx = setup();
  assert.throws(() => remove(ctx, ['form/shared']), /form\/shared is used by form\/a, form\/b/);
  assert.doesNotThrow(() => remove(ctx, ['form/shared', 'form/a', 'form/b']), 'together is fine');
});

test('a file you edited stays and leaves the lock; orphans and unused packages are reported, not removed', () => {
  const ctx = setup();
  write(ctx.target, 'src/utils/dates.ts', "import dayjs from 'dayjs';\nexport const d = dayjs; // mine\n");
  const { plan, result } = remove(ctx, ['utils/dates', 'form/a', 'form/b']);
  assert.deepEqual(plan.entries.find((e) => e.file === 'utils/dates.ts').status, 'edited');
  assert.ok(existsSync(join(ctx.target, 'src/utils/dates.ts')));
  assert.equal(readLock(ctx.target).files['utils/dates.ts'], undefined, 'it is yours alone now');
  assert.deepEqual(plan.orphans, ['form/shared']);
  assert.deepEqual(plan.packages, ['dayjs']);
  assert.ok(!result.deleted.has('utils/dates.ts'));
});

test('a dry run writes nothing, and an item that is not installed is named', () => {
  const ctx = setup();
  const before = read(ctx.target, 'kit.lock.json');
  remove(ctx, ['form/b'], true);
  assert.ok(existsSync(join(ctx.target, 'src/components/form/b/B.vue')));
  assert.equal(read(ctx.target, 'kit.lock.json'), before);
  assert.throws(() => remove(ctx, ['form/zzz']), /Not installed here: form\/zzz/);
});
