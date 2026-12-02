import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { approveBuilds, detectPackageManager, installCommand, installPackages } from '../lib/packageManager.mjs';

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

test('approveBuilds adds to allowBuilds and keeps the approvals and settings already there', () => {
  const root = project({ 'pnpm-workspace.yaml': 'packages:\n  - .\nallowBuilds:\n  esbuild: true\n  "sharp": false\nlinkWorkspacePackages: true\n' });
  assert.deepEqual(approveBuilds(root, ['vue-demi', 'sharp']), ['vue-demi'], 'a listed name, even denied, stays as it is');
  assert.equal(
    readFileSync(join(root, 'pnpm-workspace.yaml'), 'utf8'),
    'packages:\n  - .\nallowBuilds:\n  esbuild: true\n  "sharp": false\n  vue-demi: true\nlinkWorkspacePackages: true\n'
  );
  assert.deepEqual(approveBuilds(root, ['vue-demi']), [], 'running again changes nothing');
});

test('approveBuilds creates the setting or the file when there is none, and finds a parent workspace', () => {
  const bare = project();
  approveBuilds(bare, ['vue-demi']);
  assert.equal(readFileSync(join(bare, 'pnpm-workspace.yaml'), 'utf8'), 'allowBuilds:\n  vue-demi: true\n');

  const other = project({ 'pnpm-workspace.yaml': 'packages:\n  - apps/*' });
  approveBuilds(other, ['vue-demi']);
  assert.equal(readFileSync(join(other, 'pnpm-workspace.yaml'), 'utf8'), 'packages:\n  - apps/*\nallowBuilds:\n  vue-demi: true\n');

  const monorepo = project({ 'pnpm-workspace.yaml': 'allowBuilds: {}\n' });
  const app = join(monorepo, 'apps-web');
  mkdirSync(app);
  approveBuilds(app, ['vue-demi']);
  assert.equal(readFileSync(join(monorepo, 'pnpm-workspace.yaml'), 'utf8'), 'allowBuilds:\n  vue-demi: true\n');
  assert.equal(existsSync(join(app, 'pnpm-workspace.yaml')), false);
});

test('installPackages approves the builds for pnpm only, without an --allow-build flag', () => {
  const pnpm = project({ 'pnpm-lock.yaml': '', 'pnpm-workspace.yaml': 'allowBuilds:\n  esbuild: true\n' });
  const calls = [];
  installPackages({ targetRoot: pnpm, deps: ['reka-ui@2.9.8'], allowBuilds: ['vue-demi'], run: (command) => (calls.push(command), 0) });
  assert.deepEqual(calls, [['pnpm', 'add', 'reka-ui@2.9.8']]);
  assert.match(readFileSync(join(pnpm, 'pnpm-workspace.yaml'), 'utf8'), /esbuild: true\n  vue-demi: true/);

  const npm = project({ 'package-lock.json': '' });
  installPackages({ targetRoot: npm, deps: ['reka-ui@2.9.8'], allowBuilds: ['vue-demi'], run: () => 0 });
  assert.equal(existsSync(join(npm, 'pnpm-workspace.yaml')), false);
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
