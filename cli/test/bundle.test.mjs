import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, readdirSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { bundledFiles, writeBundle } from '../lib/bundle.mjs';
import { buildRegistry } from '../lib/buildRegistry.mjs';
import { applyInstall, planInstall } from '../lib/install.mjs';
import rawConfig from '../kit.config.mjs';
import { resolveConfig } from '../lib/frameworks.mjs';

const config = resolveConfig(rawConfig, 'vue');

const home = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const tmp = () => mkdtempSync(join(tmpdir(), 'kit-bundle-'));
const write = (root, file, text) => {
  mkdirSync(dirname(join(root, file)), { recursive: true });
  writeFileSync(join(root, file), text);
};
const walk = (dir, base = dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(dir, e.name), base) : [join(dir, e.name).slice(base.length + 1)]));

function fixture() {
  const root = tmp();
  write(root, 'components/button/Button.vue', '<template><button /></template>\n');
  write(root, 'components/index.ts', "export { default as Button } from './button/Button.vue';\n");
  // Importing through the barrel is what makes it part of an item's barrels.
  write(root, 'components/card/Card.vue', "<script setup lang=\"ts\">\nimport { Button } from '@/components';\n</script>\n<template><Button /></template>\n");
  write(root, 'utils/cn.ts', 'export const cn = 1;\n');
  write(root, 'utils/unused.spec.ts', 'spec\n');
  return root;
}

test('the bundle holds every item file and every barrel, and no spec', () => {
  const source = fixture();
  const { registry } = buildRegistry({ sourceRoot: source, app: [] });
  const out = tmp();

  const count = writeBundle({ registry, sourceRoot: source, outDir: out });

  assert.equal(count, walk(out).length);
  assert.deepEqual(walk(out).sort(), ['components/button/Button.vue', 'components/card/Card.vue', 'components/index.ts', 'utils/cn.ts']);
  assert.equal(readFileSync(join(out, 'utils/cn.ts'), 'utf8'), 'export const cn = 1;\n');
});

test('writeBundle replaces an older bundle and refuses a source that lacks a listed file', () => {
  const source = fixture();
  const { registry } = buildRegistry({ sourceRoot: source, app: [] });
  const out = tmp();
  write(out, 'old/stale.ts', 'stale');

  writeBundle({ registry, sourceRoot: source, outDir: out });
  assert.equal(existsSync(join(out, 'old/stale.ts')), false);

  const empty = tmp();
  assert.throws(() => writeBundle({ registry, sourceRoot: empty, outDir: tmp() }), /lacks \d+ file/);
});

test('installing from the bundle gives the same project as installing from the source', () => {
  const sourceRoot = resolve(home, config.source);
  const registry = JSON.parse(readFileSync(join(home, 'registry', 'vue.json'), 'utf8'));
  const bundle = tmp();
  writeBundle({ registry, sourceRoot, outDir: bundle });
  const names = registry.items.map((item) => item.name);

  const install = (from) => {
    const target = tmp();
    write(target, 'package.json', '{}');
    const plan = planInstall({ registry, names, sourceRoot: from, targetRoot: target });
    applyInstall(plan, { sourceRoot: from, targetRoot: target });
    return target;
  };
  const fromSource = install(sourceRoot);
  const fromBundle = install(bundle);

  const files = walk(fromSource).sort();
  assert.ok(files.length > 300);
  assert.deepEqual(walk(fromBundle).sort(), files);
  for (const file of files) assert.equal(readFileSync(join(fromBundle, file), 'utf8'), readFileSync(join(fromSource, file), 'utf8'), file);
});

test('bundledFiles lists registry files and barrels once', () => {
  const registry = {
    registries: ['components/form/index.ts'],
    items: [
      { files: ['a.ts', 'b.ts'], barrels: ['components/index.ts'] },
      { files: ['b.ts'], barrels: ['components/index.ts'] },
    ],
  };
  assert.deepEqual(bundledFiles(registry), ['a.ts', 'b.ts', 'components/form/index.ts', 'components/index.ts']);
});
