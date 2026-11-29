import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { detectPackageManager, installCommand, installPackages } from '../lib/packageManager.mjs';

const project = (files = {}) => {
  const root = mkdtempSync(join(tmpdir(), 'kit-pm-'));
  for (const [file, text] of Object.entries({ 'package.json': '{}', ...files })) writeFileSync(join(root, file), text);
  return root;
};

test('the package manager comes from packageManager, else the lockfile, else what ran kit, else npm', () => {
  assert.equal(detectPackageManager(project({ 'package.json': '{"packageManager":"yarn@4.1.0"}', 'pnpm-lock.yaml': '' })), 'yarn');
  assert.equal(detectPackageManager(project({ 'pnpm-lock.yaml': '' })), 'pnpm');
  assert.equal(detectPackageManager(project({ 'bun.lock': '' })), 'bun');
  assert.equal(detectPackageManager(project({ 'package-lock.json': '' })), 'npm');
  assert.equal(detectPackageManager(project(), 'pnpm/11.5.0 npm/? node/v24'), 'pnpm');
  assert.equal(detectPackageManager(project(), ''), 'npm');
});

test('a monorepo package uses the lockfile of a parent folder', () => {
  const root = project({ 'pnpm-lock.yaml': '' });
  const app = join(root, 'apps', 'web');
  mkdirSync(app, { recursive: true });
  writeFileSync(join(app, 'package.json'), '{}');
  assert.equal(detectPackageManager(app, ''), 'pnpm');
});

test('each manager gets its own add command and dev flag', () => {
  assert.deepEqual(installCommand('pnpm', ['vue@3.5.35'], { dev: true }), ['pnpm', 'add', '-D', 'vue@3.5.35']);
  assert.deepEqual(installCommand('npm', ['vue@3.5.35']), ['npm', 'install', 'vue@3.5.35']);
  assert.deepEqual(installCommand('npm', ['eslint@10.4.1'], { dev: true }), ['npm', 'install', '--save-dev', 'eslint@10.4.1']);
  assert.deepEqual(installCommand('yarn', ['a@1'], { dev: true }), ['yarn', 'add', '-D', 'a@1']);
  assert.deepEqual(installCommand('bun', ['a@1'], { dev: true }), ['bun', 'add', '-d', 'a@1']);
});

test('pnpm gets --allow-build for the install scripts the kit approves; the others need none', () => {
  assert.deepEqual(installCommand('pnpm', ['reka-ui@2.9.8'], { allowBuilds: ['vue-demi'] }), ['pnpm', 'add', '--allow-build=vue-demi', 'reka-ui@2.9.8']);
  assert.deepEqual(installCommand('npm', ['reka-ui@2.9.8'], { allowBuilds: ['vue-demi'] }), ['npm', 'install', 'reka-ui@2.9.8']);
});

test('installPackages runs dependencies then dev dependencies in the project, and stops at a failure', () => {
  const root = project({ 'pnpm-lock.yaml': '' });
  const calls = [];
  const ok = installPackages({ targetRoot: root, deps: ['vue@3.5.35'], devDeps: ['eslint@10.4.1'], run: (command, cwd) => (calls.push([command, cwd]), 0) });
  assert.equal(ok.failed, null);
  assert.deepEqual(calls, [
    [['pnpm', 'add', 'vue@3.5.35'], root],
    [['pnpm', 'add', '-D', 'eslint@10.4.1'], root],
  ]);

  const failing = installPackages({ targetRoot: root, deps: ['vue@3.5.35'], devDeps: ['eslint@10.4.1'], run: () => 1 });
  assert.deepEqual(failing.failed, ['pnpm', 'add', 'vue@3.5.35']);
  assert.equal(failing.ran.length, 1, 'the dev install does not run after a failure');
  assert.deepEqual(installPackages({ targetRoot: root, run: () => assert.fail('nothing to install') }).ran, []);
});
