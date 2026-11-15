import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, existsSync, rmSync, readdirSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { checkCore } from '../lib/core.mjs';
import { buildRegistry } from '../lib/buildRegistry.mjs';
import { buildReview } from '../lib/review.mjs';
import { KitError, applyInstall, planInstall, resolveClosure } from '../lib/install.mjs';
import config from '../kit.config.mjs';

const home = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const cli = join(home, 'bin', 'kit.mjs');

const tmp = () => mkdtempSync(join(tmpdir(), 'kit-'));
const write = (root, file, text) => {
  mkdirSync(dirname(join(root, file)), { recursive: true });
  writeFileSync(join(root, file), text);
};

/** A tiny source project: a component with a barrel, a util, a lib that needs the app. */
function fixture() {
  const src = tmp();
  write(src, 'components/index.ts', "export { default as Icon } from './icon/Icon.vue';\nexport { default as Card } from './card/Card.vue';\n");
  write(src, 'components/icon/Icon.vue', '<script setup lang="ts">\n  import { cn } from \'@/utils\';\n</script>\n<template><i /></template>\n');
  write(src, 'components/card/Card.vue', '<script setup lang="ts">\n  import { Icon } from \'@/components\';\n  import { ref } from \'vue\';\n  import { fmt } from \'@/utils/format\';\n</script>\n<template><Icon /></template>\n');
  write(src, 'utils/index.ts', 'export const cn = (...a: string[]) => a.join(" ");\n');
  write(src, 'utils/format.ts', "import dayjs from 'dayjs';\nexport const fmt = (d: Date) => dayjs(d).format();\n");
  write(src, 'lib/api/client.ts', "import { env } from '@/config/env';\nexport const api = env;\n");
  write(src, 'config/env.ts', 'export const env = 1;\n');
  write(src, 'stores/auth.ts', 'export const a = 1;\n');
  write(src, 'composables/useThing.ts', "import { a } from '@/stores/auth';\nexport const useThing = () => a;\n");
  return src;
}
const fixtureConfig = { app: ['^(stores|config)/'], appBound: { 'lib/api': { allow: ['config/env.ts'], why: 'reads env' } } };

test('build: groups files into items and resolves dependencies through the barrel', () => {
  const { registry } = buildRegistry({ sourceRoot: fixture(), ...fixtureConfig });
  const card = registry.items.find((i) => i.name === 'card');
  assert.deepEqual(card.registryDependencies, ['icon', 'utils/format']);
  assert.deepEqual(card.dependencies, ['vue']);
  assert.deepEqual(card.barrels, ['components/index.ts']);
  assert.deepEqual(registry.items.find((i) => i.name === 'utils/format').dependencies, ['dayjs']);
});

test('build: allows declared app bindings and reports other app imports', () => {
  const { registry, coupled } = buildRegistry({ sourceRoot: fixture(), ...fixtureConfig });
  assert.equal(registry.items.find((i) => i.name === 'lib/api').appBound, true);
  assert.deepEqual(coupled, [{ name: 'composables/useThing', imports: ['stores/auth.ts'] }]);
});

test('closure: dependencies first, each item once, unknown items rejected with a hint', () => {
  const { registry } = buildRegistry({ sourceRoot: fixture(), ...fixtureConfig });
  assert.deepEqual(resolveClosure(registry, ['card', 'icon']).map((i) => i.name), ['utils/index', 'icon', 'utils/format', 'card']);
  assert.throws(() => resolveClosure(registry, ['crad']), KitError);
  assert.throws(() => resolveClosure(registry, ['format']), /Did you mean: utils\/format/);
});

test('packages keep the source version range, and tooling is reported once styled components are in', () => {
  const project = tmp();
  write(project, 'package.json', JSON.stringify({ dependencies: { dayjs: '^1.11.0', unused: '^9.0.0' }, devDependencies: { 'tw-plugin': '^4.0.0' } }));
  write(project, 'node_modules/dayjs/package.json', JSON.stringify({ version: '1.11.7' }));
  const source = join(project, 'src');
  for (const [file, text] of Object.entries({
    'components/index.ts': "export { default as Icon } from './icon/Icon.vue';\n",
    'components/icon/Icon.vue': '<script setup lang="ts">\n  import dayjs from \'dayjs\';\n</script>\n<template><i /></template>\n',
    'utils/index.ts': 'export const cn = 1;\n',
  })) write(source, file, text);

  const { registry } = buildRegistry({ sourceRoot: source, app: [], tooling: ['tw-plugin', 'missing-in-source', 'dayjs'] });
  assert.deepEqual(registry.packages, { dayjs: '1.11.7', 'tw-plugin': '^4.0.0' });

  const target = tmp();
  write(target, 'package.json', JSON.stringify({ dependencies: {} }));
  const withComponent = planInstall({ registry, names: ['icon'], sourceRoot: source, targetRoot: target });
  assert.deepEqual(withComponent.npm.versions.dayjs, '1.11.7');
  // dayjs is already in the main install line, so the tooling line does not repeat it.
  assert.deepEqual(withComponent.tooling, ['tw-plugin', 'missing-in-source']);

  const utilOnly = planInstall({ registry, names: ['utils/index'], sourceRoot: source, targetRoot: target });
  assert.deepEqual(utilOnly.tooling, []);

  const stale = tmp();
  write(stale, 'package.json', JSON.stringify({ dependencies: { dayjs: '^2.0.0', 'unused': '1' } }));
  const mismatch = planInstall({ registry, names: ['icon'], sourceRoot: source, targetRoot: stale });
  assert.deepEqual(mismatch.npm.mismatched, [{ name: 'dayjs', yours: '^2.0.0', starter: '1.11.7' }]);
  assert.deepEqual(mismatch.npm.missing, []);
  write(stale, 'package.json', JSON.stringify({ dependencies: { dayjs: '~1.5.0' } }));
  assert.deepEqual(planInstall({ registry, names: ['icon'], sourceRoot: source, targetRoot: stale }).npm.mismatched, []);

  const real = tmp();
  write(real, 'package.json', JSON.stringify({ dependencies: {} }));
  const out = execFileSync('node', [cli, 'add', 'ui/button', '--to', real, '--dry-run'], { encoding: 'utf8' });
  assert.match(out, /pnpm add .*clsx@\d/);
  assert.match(out, /pnpm add -D .*@tailwindcss\/vite@\d/);
});

test('add: copies files, adds only the barrel lines it needs, reports missing packages', () => {
  const source = fixture();
  const { registry } = buildRegistry({ sourceRoot: source, ...fixtureConfig });
  const target = tmp();
  write(target, 'package.json', JSON.stringify({ dependencies: { vue: '3' } }));

  const plan = planInstall({ registry, names: ['card'], sourceRoot: source, targetRoot: target });
  const result = applyInstall(plan, { sourceRoot: source, targetRoot: target });

  assert.equal(result.written.length, 4);
  assert.ok(existsSync(join(target, 'src/components/card/Card.vue')));
  assert.deepEqual(plan.npm.missing, ['dayjs']);
  const barrel = readFileSync(join(target, 'src/components/index.ts'), 'utf8');
  assert.match(barrel, /Icon/);
  assert.match(barrel, /Card/);
});

test('add: dry run writes nothing; a changed file is kept unless --overwrite', () => {
  const source = fixture();
  const { registry } = buildRegistry({ sourceRoot: source, ...fixtureConfig });
  const target = tmp();

  const plan = planInstall({ registry, names: ['icon'], sourceRoot: source, targetRoot: target });
  applyInstall(plan, { sourceRoot: source, targetRoot: target, dryRun: true });
  assert.equal(existsSync(join(target, 'src')), false);

  applyInstall(plan, { sourceRoot: source, targetRoot: target });
  write(target, 'src/components/icon/Icon.vue', 'mine');

  const again = planInstall({ registry, names: ['icon'], sourceRoot: source, targetRoot: target });
  assert.equal(again.files.find((f) => f.file.endsWith('Icon.vue')).status, 'differs');
  const kept = applyInstall(again, { sourceRoot: source, targetRoot: target });
  assert.equal(kept.skipped.length, 1);
  assert.equal(readFileSync(join(target, 'src/components/icon/Icon.vue'), 'utf8'), 'mine');

  applyInstall(again, { sourceRoot: source, targetRoot: target, overwrite: true });
  assert.notEqual(readFileSync(join(target, 'src/components/icon/Icon.vue'), 'utf8'), 'mine');
});

test('add: running twice changes nothing and does not duplicate barrel lines', () => {
  const source = fixture();
  const { registry } = buildRegistry({ sourceRoot: source, ...fixtureConfig });
  const target = tmp();
  for (let i = 0; i < 2; i++) {
    const plan = planInstall({ registry, names: ['card'], sourceRoot: source, targetRoot: target });
    const result = applyInstall(plan, { sourceRoot: source, targetRoot: target });
    assert.equal(result.written.length, i === 0 ? 4 : 0);
  }
  const barrel = readFileSync(join(target, 'src/components/index.ts'), 'utf8');
  assert.equal(barrel.split('\n').filter((l) => l.includes('Icon')).length, 1);
});

test('add: keeps the existing barrel content and its line endings', () => {
  const source = fixture();
  const { registry } = buildRegistry({ sourceRoot: source, ...fixtureConfig });
  const target = tmp();
  write(target, 'src/components/index.ts', "export { default as Mine } from './Mine.vue';\r\n");
  applyInstall(planInstall({ registry, names: ['card'], sourceRoot: source, targetRoot: target }), { sourceRoot: source, targetRoot: target });
  const barrel = readFileSync(join(target, 'src/components/index.ts'), 'utf8');
  assert.match(barrel, /Mine/);
  assert.match(barrel, /Icon/);
  assert.match(barrel, /Card/);
  assert.equal(barrel.split('\r\n').length, 4);
  assert.equal(barrel.includes('\n') && barrel.replace(/\r\n/g, '').includes('\n'), false);
});

test('cli: add into a project, then a missing target fails with a message', () => {
  const target = tmp();
  const ok = execFileSync('node', [cli, 'add', 'lib/labels', '--to', target], { encoding: 'utf8' });
  assert.match(ok, /Wrote 1 file/);
  assert.ok(existsSync(join(target, 'src/lib/labels.ts')));
  assert.throws(() => execFileSync('node', [cli, 'add', 'lib/labels', '--to', join(target, 'nope')], { stdio: 'pipe' }), /Target project not found/);
  assert.throws(() => execFileSync('node', [cli, 'add', 'nothing', '--to', target], { stdio: 'pipe' }), /Unknown item/);
});

// ── the real registry ─────────────────────────────────────────────────────────────────────────

const sourceRoot = resolve(home, config.source);
const registry = JSON.parse(readFileSync(join(home, 'registry.json'), 'utf8'));

test('registry.json matches the source (run "kit build" after changing the starter)', () => {
  const fresh = buildRegistry({ sourceRoot, app: config.app, appBound: config.appBound, ambient: config.ambient, tooling: config.tooling, registries: config.registries, core: config.core }).registry;
  assert.deepEqual(registry, fresh);
});

test('the core package items are framework-free and need nothing outside the package', () => {
  assert.deepEqual(checkCore(registry.items, registry.core), []);
});

test('the real source has no unexpected app imports', () => {
  const { coupled } = buildRegistry({ sourceRoot, app: config.app, appBound: config.appBound, ambient: config.ambient });
  assert.deepEqual(coupled, []);
});

/** Names a file exports, following `export *` and re-exports through the installed files. */
function exportedNames(root, file, seen = new Set()) {
  if (seen.has(file) || !existsSync(join(root, 'src', file))) return new Set();
  seen.add(file);
  const text = readFileSync(join(root, 'src', file), 'utf8');
  const names = new Set();
  for (const m of text.matchAll(/export\s+(?:declare\s+)?(?:const|let|function|class|interface|type|enum)\s+(\w+)/g)) names.add(m[1]);
  for (const m of text.matchAll(/export\s+const\s+\[([^\]]*)\]/g)) m[1].split(',').map((n) => n.trim()).filter(Boolean).forEach((n) => names.add(n));
  for (const m of text.matchAll(/export\s+(?:type\s+)?\{([^}]*)\}(?:\s+from\s+['"][^'"]+['"])?/g)) {
    m[1].split(',').map((n) => n.trim()).filter(Boolean).forEach((n) => names.add((n.split(/\s+as\s+/)[1] ?? n).trim()));
  }
  for (const m of text.matchAll(/export\s+\*\s+from\s+['"](\.[^'"]*)['"]/g)) {
    const base = relative(join(root, 'src'), resolve(dirname(join(root, 'src', file)), m[1])).split(sep).join('/');
    const next = [`${base}.ts`, `${base}/index.ts`].find((c) => existsSync(join(root, 'src', c)));
    if (next) exportedNames(root, next, seen).forEach((n) => names.add(n));
  }
  return names;
}

/** Every relative or "@/" import of an installed file must resolve, and a barrel must export the names. */
function unresolvedImports(root) {
  const files = [];
  const walk = (d) => readdirSync(d).forEach((n) => (statSync(join(d, n)).isDirectory() ? walk(join(d, n)) : files.push(join(d, n))));
  walk(join(root, 'src'));
  const rel = (p) => relative(join(root, 'src'), p).split(sep).join('/');
  const set = new Set(files.map(rel));
  const resolveFile = (base) => [base, `${base}.ts`, `${base}.vue`, `${base}.css`, `${base}/index.ts`].find((c) => set.has(c));
  const missing = [];
  for (const file of files.filter((f) => /\.(vue|ts)$/.test(f))) {
    const text = readFileSync(file, 'utf8');
    const code = file.endsWith('.vue') ? (text.match(/<script[\s\S]*?<\/script>/g) ?? []).join('\n') : text;
    for (const m of code.matchAll(/(?:import|export)\s+(type\s+)?([\s\S]*?)\s*from\s+['"]([^'"]+)['"]|import\s+['"]([^'"]+)['"]/g)) {
      const spec = m[3] ?? m[4];
      if (!(spec.startsWith('.') || spec.startsWith('@/'))) continue;
      const base = spec.startsWith('@/') ? spec.slice(2) : relative(join(root, 'src'), resolve(dirname(file), spec)).split(sep).join('/');
      const target = resolveFile(base);
      if (!target) {
        missing.push(`${rel(file)} -> ${spec}`);
        continue;
      }
      if (!target.endsWith('index.ts') || !m[2]) continue;
      const wanted = [...(m[2].match(/\{([^}]*)\}/)?.[1] ?? '').split(',')]
        .map((n) => n.trim())
        .filter((n) => n && !n.startsWith('type '))
        .map((n) => n.split(/\s+as\s+/)[0].trim());
      const have = exportedNames(root, target);
      for (const name of wanted) if (!have.has(name)) missing.push(`${rel(file)} -> ${name} from ${spec}`);
    }
  }
  return missing;
}

test('every item installs on its own into an empty project with all its imports present', () => {
  const failures = [];
  for (const item of registry.items) {
    const target = tmp();
    const plan = planInstall({ registry, names: [item.name], sourceRoot, targetRoot: target });
    applyInstall(plan, { sourceRoot, targetRoot: target });
    // An app-bound item in the closure may import its app file; nothing else may be missing.
    const allowed = plan.items.flatMap((i) => config.appBound[i.name]?.allow ?? []).map((a) => a.replace(/\.ts$/, ''));
    const missing = unresolvedImports(target).filter((m) => !allowed.some((a) => m.endsWith(`@/${a}`)));
    if (missing.length) failures.push(`${item.name}: ${missing.slice(0, 3).join('; ')}`);
    rmSync(target, { recursive: true, force: true });
  }
  assert.deepEqual(failures, []);
});

test('review lists every item and every file, and the barrel lines', () => {
  const review = buildReview({ registry, sourceRoot, generated: 'test' });
  for (const item of registry.items) {
    assert.ok(review.includes(`\`${item.name}\``), `item ${item.name}`);
    for (const file of item.files) assert.ok(review.includes(`\`${file}\``), `file ${file}`);
  }
  assert.match(review, /`components\/index\.ts` \(\d+ lines\)/);
  assert.match(review, new RegExp(`${registry.items.length} items`));
});
