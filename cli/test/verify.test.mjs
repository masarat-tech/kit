import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import config from '../kit.config.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const starterOf = (framework) => resolve(here, '..', config.frameworks[framework].source, '..');
const verifyOf = (framework) => join(starterOf(framework), 'scripts', 'verify.mjs');
const registryOf = (framework) => JSON.parse(readFileSync(join(here, '..', 'registry', `${framework}.json`), 'utf8'));

const SCRIPTS = ['verify', 'format:check', 'audit:deps', 'scan', 'scan:secrets'];

for (const framework of Object.keys(config.frameworks)) {
  test(`${framework}: init writes verify.mjs, its scripts and both hooks`, () => {
    const { lint } = registryOf(framework);
    assert.ok('scripts/verify.mjs' in lint.files);
    for (const name of SCRIPTS) assert.ok(lint.scripts[name], `${name} script`);
    assert.deepEqual(Object.keys(lint.hooks.files).sort(), ['.husky/pre-commit', '.husky/pre-push']);
  });
}

test('the Vue and React starters carry the same verify.mjs', () => {
  assert.equal(readFileSync(verifyOf('vue'), 'utf8'), readFileSync(verifyOf('react'), 'utf8'));
});

/** A project whose scripts are plain shell commands, so the test needs no tools. */
function run(scripts, args = []) {
  const root = mkdtempSync(join(tmpdir(), 'kit-verify-'));
  mkdirSync(join(root, 'scripts'));
  writeFileSync(join(root, 'package.json'), JSON.stringify({ name: 'app', scripts }));
  writeFileSync(join(root, 'scripts', 'verify.mjs'), readFileSync(verifyOf('vue'), 'utf8'));
  const result = spawnSync('node', ['scripts/verify.mjs', ...args], { cwd: root, encoding: 'utf8' });
  return { status: result.status, out: result.stdout };
}

test('verify skips a step whose script is missing and does not count it as a pass', () => {
  const { status, out } = run({ lint: 'echo ok', build: 'echo built' });
  assert.equal(status, 0);
  assert.match(out, /Type check\.\.\. .*skipped.*no "type-check" script/);
  assert.match(out, /ESLint\.\.\. .*passed/);
  assert.match(out, /SUCCESS.*\(4 skipped\)/);
});

test('verify runs every step after a failure, then exits 1 naming the failed ones', () => {
  const { status, out } = run({ lint: 'echo lint-broke && exit 1', build: 'echo built' });
  assert.equal(status, 1);
  assert.match(out, /lint-broke/);
  assert.match(out, /Build\.\.\. .*passed/);
  assert.match(out, /FAILURE: lint/);
});

test('verify --only runs just the named steps and --fast skips the slow ones', () => {
  const scripts = { lint: 'echo ok', build: 'echo built' };
  const only = run(scripts, ['--only', 'lint']);
  assert.doesNotMatch(only.out, /Build/);
  const fast = run(scripts, ['--fast']);
  assert.doesNotMatch(fast.out, /Build/);
  assert.match(fast.out, /ESLint\.\.\. .*passed/);
});
