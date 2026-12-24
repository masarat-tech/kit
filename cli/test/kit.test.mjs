import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, existsSync, rmSync, readdirSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { buildRegistry } from '../lib/buildRegistry.mjs';
import { findProblems, maintained } from '../lib/maintain.mjs';
import { KitError, applyInstall, planInstall, resolveClosure } from '../lib/install.mjs';
import rawConfig from '../kit.config.mjs';
import { resolveConfig } from '../lib/frameworks.mjs';
import descriptions from '../descriptions.mjs';
import { placeFile, resolveLayout } from '../lib/layouts.mjs';

const config = resolveConfig(rawConfig, 'vue');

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
  write(real, 'pnpm-lock.yaml', '');
  const out = execFileSync('node', [cli, 'add', '--framework', 'vue', 'ui/button', '--to', real, '--dry-run'], { encoding: 'utf8' });
  assert.match(out, /Would install the packages they need:\n  pnpm add .*clsx@\d/);
  assert.match(out, /pnpm add -D .*@tailwindcss\/vite@\d/);
  rmSync(join(real, 'pnpm-lock.yaml'));
  const npm = execFileSync('node', [cli, 'add', '--framework', 'vue', 'ui/button', '--to', real, '--dry-run'], { encoding: 'utf8', env: { ...process.env, npm_config_user_agent: '' } });
  assert.match(npm, /npm install .*clsx@\d/, 'no lockfile: npm');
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

test('add: writes a folder barrel nobody imports, with multi-line exports, only for what is installed', () => {
  const src = tmp();
  write(src, 'composables/useA.ts', 'export const useA = () => 1;\nexport const helperA = 2;\n');
  write(src, 'composables/useB.ts', 'export const useB = () => 1;\n');
  write(src, 'composables/index.ts', "export {\n  useA,\n  helperA,\n} from './useA';\nexport { useB } from './useB';\n");
  const { registry } = buildRegistry({ sourceRoot: src, app: [] });
  assert.deepEqual(registry.items.find((i) => i.name === 'composables/useA').barrels, ['composables/index.ts']);

  const target = tmp();
  applyInstall(planInstall({ registry, names: ['composables/useA'], sourceRoot: src, targetRoot: target }), { sourceRoot: src, targetRoot: target });
  assert.equal(readFileSync(join(target, 'src/composables/index.ts'), 'utf8'), "export {\n  useA,\n  helperA,\n} from './useA';\n");

  applyInstall(planInstall({ registry, names: ['composables/useA', 'composables/useB'], sourceRoot: src, targetRoot: target }), { sourceRoot: src, targetRoot: target });
  assert.equal(readFileSync(join(target, 'src/composables/index.ts'), 'utf8'), "export {\n  useA,\n  helperA,\n} from './useA';\nexport { useB } from './useB';\n", 'the multi-line export is not added twice');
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
  const ok = execFileSync('node', [cli, 'add', '--framework', 'vue', '--no-install', 'utils/device', '--to', target], { encoding: 'utf8' });
  assert.match(ok, /Wrote 1 file/);
  assert.ok(existsSync(join(target, 'src/utils/device.ts')));
  // Core items are never copied: the package is what the project installs.
  const core = execFileSync('node', [cli, 'add', '--framework', 'vue', '--no-install', 'utils/labels', '--to', target], { encoding: 'utf8' });
  assert.match(core, /Wrote 0 file/);
  assert.match(core, /never copied: utils\/labels/);
  assert.match(core, /@masarat-tech\/kit-core/);
  assert.equal(existsSync(join(target, 'src/utils/labels.ts')), false);
  assert.throws(() => execFileSync('node', [cli, 'add', '--framework', 'vue', '--no-install', 'utils/device', '--to', join(target, 'nope')], { stdio: 'pipe' }), /Project not found/);
  assert.throws(() => execFileSync('node', [cli, 'add', '--framework', 'vue', '--no-install', 'nothing', '--to', target], { stdio: 'pipe' }), /Unknown item/);
});

// ── the real registry ─────────────────────────────────────────────────────────────────────────

const sourceRoot = resolve(home, config.source);
const registry = JSON.parse(readFileSync(join(home, 'registry', 'vue.json'), 'utf8'));

test('kit check finds no problems in the real starters (fresh registries, no app imports, framework-free core that matches in both, every item described)', () => {
  const targets = maintained({ rawConfig, descriptions, home });
  const registries = Object.fromEntries(targets.map((t) => [t.framework, JSON.parse(readFileSync(join(home, 'registry', `${t.framework}.json`), 'utf8'))]));
  assert.deepEqual(findProblems({ targets, registries, home }), []);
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
function unresolvedImports(root, alias = '@/') {
  const files = [];
  const walk = (d) => readdirSync(d).forEach((n) => (statSync(join(d, n)).isDirectory() ? walk(join(d, n)) : files.push(join(d, n))));
  if (existsSync(join(root, 'src'))) walk(join(root, 'src'));
  const rel = (p) => relative(join(root, 'src'), p).split(sep).join('/');
  const set = new Set(files.map(rel));
  const resolveFile = (base) => [base, `${base}.ts`, `${base}.vue`, `${base}.css`, `${base}/index.ts`].find((c) => set.has(c));
  const missing = [];
  for (const file of files.filter((f) => /\.(vue|ts)$/.test(f))) {
    const text = readFileSync(file, 'utf8');
    const source = file.endsWith('.vue') ? (text.match(/<script[\s\S]*?<\/script>/g) ?? []).join('\n') : text;
    // Commented-out code is not an import (the registry ignores it the same way).
    const code = source.replace(/^\s*\/\*[\s\S]*?\*\//gm, '').replace(/^\s*\/\/.*$/gm, '');
    for (const m of code.matchAll(/(?:import|export)\s+(type\s+)?([\s\S]*?)\s*from\s+['"]([^'"]+)['"]|import\s+['"]([^'"]+)['"]/g)) {
      const spec = m[3] ?? m[4];
      if (!(spec.startsWith('.') || spec.startsWith(alias))) continue;
      const base = spec.startsWith(alias) ? spec.slice(alias.length) : relative(join(root, 'src'), resolve(dirname(file), spec)).split(sep).join('/');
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

for (const layoutName of ['domain-driven', 'monorepo-ui']) {
  test(`every item installs with the ${layoutName} layout and all its imports resolve`, () => {
    const layout = resolveLayout(layoutName);
    const failures = [];
    for (const item of registry.items) {
      const target = tmp();
      const plan = planInstall({ registry, names: [item.name], sourceRoot, targetRoot: target, layout: layoutName });
      applyInstall(plan, { sourceRoot, targetRoot: target });
      const allowed = plan.items.flatMap((i) => config.appBound[i.name]?.allow ?? []).map((a) => a.replace(/\.ts$/, ''));
      const missing = unresolvedImports(target, layout.alias).filter((m) => !allowed.some((a) => m.endsWith(`${layout.alias}${a}`)));
      if (plan.files.some((f) => f.rel !== placeFile(layout, f.file))) failures.push(`${item.name}: rel mismatch`);
      if (missing.length) failures.push(`${item.name}: ${missing.slice(0, 3).join('; ')}`);
      rmSync(target, { recursive: true, force: true });
    }
    assert.deepEqual(failures, []);
  });
}

test('the layout is kept in the lock, and update, diff and remove find the moved files', () => {
  const target = tmp();
  const name = registry.items.find((i) => i.type === 'component' && !registry.core?.items.includes(i.name)).name;
  const plan = planInstall({ registry, names: [name], sourceRoot, targetRoot: target, layout: 'domain-driven' });
  applyInstall(plan, { sourceRoot, targetRoot: target });
  assert.equal(JSON.parse(readFileSync(join(target, 'kit.lock.json'), 'utf8')).layout, 'domain-driven');
  assert.ok(existsSync(join(target, 'src/shared/ui')));
  assert.ok(!existsSync(join(target, 'src/components')));
  // Later commands read the layout from the lock.
  const again = planInstall({ registry, names: [name], sourceRoot, targetRoot: target });
  assert.ok(again.files.every((f) => f.status === 'identical'));
  assert.throws(() => planInstall({ registry, names: [name], sourceRoot, targetRoot: target, layout: 'monorepo-ui' }), KitError);
  rmSync(target, { recursive: true, force: true });
});
