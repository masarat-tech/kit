// The lint and format setup: `describeLint` reads it from the starter when the kit is built (into
// registry.json), `initLint` writes it into a project at `kit init`. Nothing is overwritten: a project
// that has its own ESLint or Prettier config, script or lint-staged block keeps it.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { hashText, readLock, writeLock } from './lock.mjs';

/** Where the bundle keeps the starter's root files (src files sit at the bundle root). */
export const TEMPLATE_DIR = '_project';

const readJson = (file) => JSON.parse(readFileSync(file, 'utf8'));

/** Other names of a config, so a project with any of them keeps its own. */
const ALTERNATIVES = {
  'eslint.config.ts': {
    files: ['eslint.config.js', 'eslint.config.mjs', 'eslint.config.cjs', 'eslint.config.mts', 'eslint.config.cts', '.eslintrc', '.eslintrc.js', '.eslintrc.cjs', '.eslintrc.json', '.eslintrc.yml', '.eslintrc.yaml'],
    key: 'eslintConfig',
  },
  '.prettierrc': {
    files: ['.prettierrc.json', '.prettierrc.json5', '.prettierrc.yml', '.prettierrc.yaml', '.prettierrc.toml', '.prettierrc.js', '.prettierrc.cjs', '.prettierrc.mjs', 'prettier.config.js', 'prettier.config.cjs', 'prettier.config.mjs', 'prettier.config.ts'],
    key: 'prettier',
  },
  'lint-staged': {
    files: ['.lintstagedrc', '.lintstagedrc.json', '.lintstagedrc.yaml', '.lintstagedrc.yml', '.lintstagedrc.mjs', '.lintstagedrc.cjs', '.lintstagedrc.js', 'lint-staged.config.js', 'lint-staged.config.mjs', 'lint-staged.config.cjs'],
  },
};

/** The `lint` part of registry.json: the files, scripts, keys and tested package versions. */
export function describeLint(lint, starterRoot) {
  if (!lint) return null;
  const pkg = readJson(join(starterRoot, 'package.json'));
  const pick = (names, from) => Object.fromEntries(names.map((name) => {
    if (from?.[name] === undefined) throw new Error(`The starter's package.json has no "${name}" (kit.config.mjs lint)`);
    return [name, from[name]];
  }));
  const files = { ...lint.files, ...lint.hooks?.files };
  for (const file of Object.keys(files)) {
    if (!existsSync(join(starterRoot, file))) throw new Error(`The starter has no ${file} (kit.config.mjs lint)`);
  }
  const declared = { ...pkg.dependencies, ...pkg.devDependencies };
  const version = (name) => {
    const installed = join(starterRoot, 'node_modules', name, 'package.json');
    return existsSync(installed) ? readJson(installed).version : declared[name];
  };
  const packages = [...new Set(Object.values(files).flat())].sort();
  return {
    files: lint.files,
    scripts: pick(lint.scripts, pkg.scripts),
    hooks: lint.hooks ? { files: lint.hooks.files, scripts: pick(lint.hooks.scripts, pkg.scripts), keys: pick(lint.hooks.keys, pkg) } : null,
    packages: Object.fromEntries(packages.map((name) => [name, version(name)])),
  };
}

export const lintTemplateFiles = (lint) => (lint ? Object.keys({ ...lint.files, ...lint.hooks?.files }) : []);

const step = (file, status, note) => ({ file, status, note });

/** Which config the project already has for this file, if any. */
function existing(targetRoot, file, pkg) {
  if (existsSync(join(targetRoot, file))) return file;
  const other = ALTERNATIVES[file];
  const found = other?.files.find((name) => existsSync(join(targetRoot, name)));
  if (found) return found;
  return other?.key && pkg[other.key] !== undefined ? `package.json "${other.key}"` : null;
}

/**
 * Writes the lint files the project lacks and adds the missing scripts (and, with `hooks`, the
 * pre-commit hook and lint-staged). Returns the steps for the report and the packages to install.
 */
export function initLint({ targetRoot, lint, templateRoot, hooks = false }) {
  const pkgFile = join(targetRoot, 'package.json');
  const raw = readFileSync(pkgFile, 'utf8');
  const pkg = JSON.parse(raw);
  const steps = [];
  const needed = new Set();
  // The files that are the kit's (written now, or already identical), so `kit update` refreshes them.
  const lock = readLock(targetRoot);
  const own = (file, text) => (lock.project[file] = { hash: hashText(text), kind: 'lint' });

  const files = { ...lint.files, ...(hooks ? lint.hooks?.files : {}) };
  for (const [file, packages] of Object.entries(files)) {
    const kit = readFileSync(join(templateRoot, file), 'utf8');
    const theirs = existing(targetRoot, file, pkg);
    if (theirs === file && readFileSync(join(targetRoot, file), 'utf8').replace(/\r\n/g, '\n') === kit.replace(/\r\n/g, '\n')) {
      steps.push(step(file, 'done', 'already the kit version'));
      packages.forEach((name) => needed.add(name));
      own(file, kit);
    } else if (theirs) {
      steps.push(step(file, 'manual', `you have ${theirs}: kept. The kit's version to compare: ${join(templateRoot, file)}`));
    } else {
      mkdirSync(dirname(join(targetRoot, file)), { recursive: true });
      writeFileSync(join(targetRoot, file), kit);
      steps.push(step(file, 'added', 'written'));
      packages.forEach((name) => needed.add(name));
      own(file, kit);
    }
  }
  writeLock(targetRoot, lock);

  let changed = false;
  const scripts = { ...lint.scripts, ...(hooks ? lint.hooks?.scripts : {}) };
  for (const [name, command] of Object.entries(scripts)) {
    const current = pkg.scripts?.[name];
    if (current === command) continue;
    if (current !== undefined) {
      steps.push(step(`package.json scripts.${name}`, 'manual', `you have "${current}": kept. The kit runs "${command}"`));
      continue;
    }
    pkg.scripts = { ...pkg.scripts, [name]: command };
    steps.push(step(`package.json scripts.${name}`, 'added', command));
    changed = true;
  }
  for (const [key, value] of Object.entries(hooks ? (lint.hooks?.keys ?? {}) : {})) {
    const theirs = pkg[key] !== undefined ? `package.json "${key}"` : ALTERNATIVES[key]?.files.find((name) => existsSync(join(targetRoot, name)));
    if (JSON.stringify(pkg[key]) === JSON.stringify(value)) {
      steps.push(step(`package.json ${key}`, 'done', 'already the kit version'));
      continue;
    }
    if (theirs) {
      steps.push(step(`package.json ${key}`, 'manual', `you have ${theirs}: kept`));
      continue;
    }
    pkg[key] = value;
    steps.push(step(`package.json ${key}`, 'added', 'written'));
    changed = true;
  }
  if (changed) {
    const indent = /^\{\r?\n([ \t]+)"/.exec(raw)?.[1] ?? '  ';
    const eol = raw.includes('\r\n') ? '\r\n' : '\n';
    writeFileSync(pkgFile, JSON.stringify(pkg, null, indent).replace(/\n/g, eol) + eol);
  }

  const declared = { ...pkg.dependencies, ...pkg.devDependencies };
  const missing = [...needed].filter((name) => !declared[name]).sort();
  return { steps, missing: missing.map((name) => (lint.packages[name] ? `${name}@${lint.packages[name]}` : name)) };
}
