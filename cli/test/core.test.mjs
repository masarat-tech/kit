import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { buildRegistry } from '../lib/buildRegistry.mjs';
import { checkCore, rewriteToPackage, writeCorePackage } from '../lib/core.mjs';
import { applyInstall, planInstall } from '../lib/install.mjs';
import { hashText, readLock } from '../lib/lock.mjs';

const tmp = () => mkdtempSync(join(tmpdir(), 'kit-core-'));
const write = (root, file, text) => {
  mkdirSync(dirname(join(root, file)), { recursive: true });
  writeFileSync(join(root, file), text);
};
const core = { package: '@acme/core', items: ['lib/table', 'utils/toast'] };

test('rewriteToPackage points core imports at the package and leaves the rest', () => {
  const text = [
    "import { a } from '@/lib/table';",
    "import { b } from '@/lib/table/config';",
    "import { c } from './toast';",
    "import { d } from '@/utils/cn';",
    "import { e } from './other';",
    "export type { F } from '@/utils/toast';",
    "const g = await import('@/lib/table');",
  ].join('\n');

  const out = rewriteToPackage(text, core, 'utils/clipboard.ts').split('\n');

  assert.equal(out[0], "import { a } from '@acme/core/lib/table';");
  assert.equal(out[1], "import { b } from '@acme/core/lib/table/config';");
  assert.equal(out[2], "import { c } from '@acme/core/utils/toast';");
  assert.equal(out[3], "import { d } from '@/utils/cn';");
  assert.equal(out[4], "import { e } from './other';");
  assert.equal(out[5], "export type { F } from '@acme/core/utils/toast';");
  assert.equal(out[6], "const g = await import('@acme/core/lib/table');");
});

test('rewriteToPackage does not touch a relative import that leaves src or a lookalike name', () => {
  const out = rewriteToPackage("import a from '../../x';\nimport b from '@/lib/tables';", core, 'a.ts');
  assert.equal(out, "import a from '../../x';\nimport b from '@/lib/tables';");
});

function source() {
  const root = tmp();
  write(root, 'utils/toast.ts', 'export const toast = 1;\n');
  write(root, 'lib/table/index.ts', "export * from './config';\n");
  write(root, 'lib/table/config.ts', "import { toast } from '@/utils/toast';\nexport const config = toast;\n");
  write(root, 'composables/useThing.ts', "import { config } from '@/lib/table';\nimport { toast } from '@/utils/toast';\nexport const x = [config, toast];\n");
  write(root, 'utils/vueThing.ts', "import { ref } from 'vue';\nexport const r = ref(1);\n");
  return root;
}

test('checkCore accepts a closed framework-free set and names each problem otherwise', () => {
  const { registry } = buildRegistry({ sourceRoot: source(), app: [], core });
  assert.deepEqual(checkCore(registry.items, registry.core), []);

  const bad = { package: '@acme/core', items: ['lib/table', 'utils/vueThing', 'utils/missing'] };
  const problems = checkCore(registry.items, bad);
  assert.ok(problems.some((p) => p.includes('utils/vueThing') && p.includes('vue')));
  assert.ok(problems.some((p) => p.includes('utils/missing')));
  assert.ok(problems.some((p) => p.includes('lib/table needs utils/toast')));
});

test('a project that depends on the core package gets copies that import it, and no core files', () => {
  const src = source();
  const { registry } = buildRegistry({ sourceRoot: src, app: [], core });
  const target = tmp();
  write(target, 'package.json', JSON.stringify({ dependencies: { '@acme/core': 'file:../core' } }));

  const plan = planInstall({ registry, names: ['composables/useThing'], sourceRoot: src, targetRoot: target });
  assert.deepEqual(plan.viaPackage.sort(), ['lib/table', 'utils/toast']);
  assert.deepEqual(plan.files.map((f) => f.file), ['composables/useThing.ts']);
  applyInstall(plan, { sourceRoot: src, targetRoot: target });

  const body = readFileSync(join(target, 'src/composables/useThing.ts'), 'utf8');
  assert.match(body, /from '@acme\/core\/lib\/table'/);
  assert.match(body, /from '@acme\/core\/utils\/toast'/);
  assert.equal(existsSync(join(target, 'src/lib/table/index.ts')), false);
  // The lock hashes what was written, so a second add sees the copy as identical.
  assert.equal(readLock(target).files['composables/useThing.ts'], hashText(body));
  const again = planInstall({ registry, names: ['composables/useThing'], sourceRoot: src, targetRoot: target });
  assert.equal(again.files[0].status, 'identical');
});

test('a project without the package still never gets core files, and the package is added to its installs', () => {
  const src = source();
  const { registry } = buildRegistry({ sourceRoot: src, app: [], core });
  const target = tmp();
  write(target, 'package.json', '{}');

  const plan = planInstall({ registry, names: ['composables/useThing'], sourceRoot: src, targetRoot: target });

  assert.deepEqual(plan.viaPackage.sort(), ['lib/table', 'utils/toast']);
  assert.deepEqual(plan.files.map((f) => f.file), ['composables/useThing.ts']);
  assert.match(plan.files[0].text, /from '@acme\/core\/lib\/table'/);
  assert.ok(plan.npm.missing.includes('@acme/core'));
});

test('writeCorePackage writes relative imports, an exports map and peer dependencies', () => {
  const src = source();
  const { registry } = buildRegistry({ sourceRoot: src, app: [], core });
  const out = tmp();

  const result = writeCorePackage({ registry, sourceRoot: src, outDir: out });

  assert.equal(result.files, 3);
  assert.equal(readFileSync(join(out, 'src/lib/table/config.ts'), 'utf8').split('\n')[0], "import { toast } from '../../utils/toast.js';");
  const pkg = JSON.parse(readFileSync(join(out, 'package.json'), 'utf8'));
  assert.equal(pkg.name, '@acme/core');
  assert.deepEqual(Object.keys(pkg.exports).sort(), ['./lib/table', './lib/table/*', './utils/toast']);
  assert.equal(pkg.exports['./utils/toast'].import, './dist/utils/toast.js');
  assert.equal(pkg.exports['./lib/table'].import, './dist/lib/table/index.js');
});

test('writeCorePackage peers accept the tested version and later minors, from an exact version or a range', () => {
  const src = source();
  write(src, 'utils/toast.ts', "import dayjs from 'dayjs';\nimport * as yup from 'yup';\nexport const toast = () => [dayjs, yup];\n");
  const { registry } = buildRegistry({ sourceRoot: src, app: [], core });
  const out = tmp();
  // A starter without node_modules records its declared ranges instead of installed versions.
  writeCorePackage({ registry: { ...registry, packages: { dayjs: '1.11.21', yup: '^1.7.1' } }, sourceRoot: src, outDir: out });
  const peers = JSON.parse(readFileSync(join(out, 'package.json'), 'utf8')).peerDependencies;
  assert.deepEqual(peers, { dayjs: '^1.11.21', yup: '^1.7.1' });
});

test('writeCorePackage refuses a core that is not closed', () => {
  const src = source();
  const { registry } = buildRegistry({ sourceRoot: src, app: [], core: { package: '@acme/core', items: ['lib/table'] } });
  assert.throws(() => writeCorePackage({ registry, sourceRoot: src, outDir: tmp() }), /needs utils\/toast/);
});
