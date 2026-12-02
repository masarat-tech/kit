import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { initLint } from '../lib/lint.mjs';

const tmp = () => mkdtempSync(join(tmpdir(), 'kit-lint-'));
const write = (root, file, text) => {
  mkdirSync(dirname(join(root, file)), { recursive: true });
  writeFileSync(join(root, file), text);
};
const read = (root, file) => readFileSync(join(root, file), 'utf8');

const lint = {
  files: { 'eslint.config.ts': ['eslint', 'jiti'], '.prettierrc': ['prettier'], '.prettierignore': [] },
  scripts: { lint: 'eslint .', format: 'prettier --write src' },
  hooks: { files: { '.husky/pre-commit': ['husky', 'lint-staged'] }, scripts: { prepare: 'husky' }, keys: { 'lint-staged': { '*.ts': ['eslint --fix'] } } },
  packages: { eslint: '10.4.1', jiti: '2.7.0', prettier: '3.8.3', husky: '9.1.7', 'lint-staged': '17.0.7' },
};

function templates() {
  const root = tmp();
  write(root, 'eslint.config.ts', 'export default [];\n');
  write(root, '.prettierrc', '{ "semi": true }\n');
  write(root, '.prettierignore', 'dist\n');
  write(root, '.husky/pre-commit', 'pnpm exec lint-staged\n');
  return root;
}
const project = (pkg = { name: 'app', dependencies: {} }, files = {}) => {
  const root = tmp();
  write(root, 'package.json', JSON.stringify(pkg, null, 2) + '\n');
  for (const [file, text] of Object.entries(files)) write(root, file, text);
  return root;
};
const statusOf = (steps) => Object.fromEntries(steps.map((s) => [s.file, s.status]));

test('init lint: an empty project gets the files, the scripts and a pinned install line', () => {
  const root = project();
  const { steps, missing } = initLint({ targetRoot: root, lint, templateRoot: templates() });

  assert.equal(read(root, 'eslint.config.ts'), 'export default [];\n');
  assert.equal(read(root, '.prettierignore'), 'dist\n');
  assert.deepEqual(JSON.parse(read(root, 'package.json')).scripts, { lint: 'eslint .', format: 'prettier --write src' });
  assert.deepEqual(missing, ['eslint@10.4.1', 'jiti@2.7.0', 'prettier@3.8.3']);
  assert.ok(steps.every((s) => s.status === 'added'));
  assert.equal(existsSync(join(root, '.husky')), false, 'no hook without --hooks');
});

test('init lint: a second run changes nothing and reports done', () => {
  const root = project();
  const templateRoot = templates();
  initLint({ targetRoot: root, lint, templateRoot });
  const before = read(root, 'package.json');

  const { steps } = initLint({ targetRoot: root, lint, templateRoot });
  assert.equal(read(root, 'package.json'), before);
  assert.deepEqual(steps.map((s) => s.status), ['done', 'done', 'done']);
});

test('init lint: your own ESLint and Prettier configs and scripts are kept, in any of their forms', () => {
  const root = project({ name: 'app', prettier: { semi: false }, scripts: { lint: 'eslint src --max-warnings 0' }, devDependencies: {} }, { '.eslintrc.json': '{}' });
  const { steps, missing } = initLint({ targetRoot: root, lint, templateRoot: templates() });
  const status = statusOf(steps);

  assert.equal(status['eslint.config.ts'], 'manual');
  assert.match(steps.find((s) => s.file === 'eslint.config.ts').note, /you have \.eslintrc\.json: kept/);
  assert.equal(existsSync(join(root, 'eslint.config.ts')), false);
  assert.equal(status['.prettierrc'], 'manual');
  assert.match(steps.find((s) => s.file === '.prettierrc').note, /package\.json "prettier"/);
  assert.equal(status['package.json scripts.lint'], 'manual');
  assert.equal(JSON.parse(read(root, 'package.json')).scripts.lint, 'eslint src --max-warnings 0');
  assert.equal(status['package.json scripts.format'], 'added');
  assert.deepEqual(missing, [], 'nothing to install for configs you kept');
});

test('init lint: a different file with the same name is kept, and the kit copy is named', () => {
  const templateRoot = templates();
  const root = project(undefined, { '.prettierrc': '{ "semi": false }\n' });
  const { steps } = initLint({ targetRoot: root, lint, templateRoot });

  assert.equal(read(root, '.prettierrc'), '{ "semi": false }\n');
  assert.match(steps.find((s) => s.file === '.prettierrc').note, new RegExp(join(templateRoot, '.prettierrc').replace(/[.*+?^${}()|[\]\\/]/g, '\\$&')));
});

test('init lint --hooks: the pre-commit hook, prepare script and lint-staged block; your lint-staged config is kept', () => {
  const root = project();
  initLint({ targetRoot: root, lint, templateRoot: templates(), hooks: true });
  const pkg = JSON.parse(read(root, 'package.json'));
  assert.equal(read(root, '.husky/pre-commit'), 'pnpm exec lint-staged\n');
  assert.equal(pkg.scripts.prepare, 'husky');
  assert.deepEqual(pkg['lint-staged'], { '*.ts': ['eslint --fix'] });

  const own = project(undefined, { '.lintstagedrc.json': '{}' });
  const { steps, missing } = initLint({ targetRoot: own, lint, templateRoot: templates(), hooks: true });
  assert.equal(statusOf(steps)['package.json lint-staged'], 'manual');
  assert.equal(JSON.parse(read(own, 'package.json'))['lint-staged'], undefined);
  assert.ok(missing.includes('husky@9.1.7') && missing.includes('lint-staged@17.0.7'));
});

test('init lint: package.json keeps its indentation and line endings', () => {
  const root = tmp();
  write(root, 'package.json', '{\r\n\t"name": "app"\r\n}\r\n');
  initLint({ targetRoot: root, lint, templateRoot: templates() });

  const text = read(root, 'package.json');
  assert.match(text, /^\{\r\n\t"name": "app",\r\n\t"scripts": \{\r\n\t\t"lint"/);
  assert.equal(text.replace(/\r\n/g, '').includes('\n'), false);
});
