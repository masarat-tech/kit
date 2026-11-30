// Installs the packages kit items need, with the project's own package manager. Which one: the
// `packageManager` field of package.json, else the lockfile (in the project or a parent folder, for
// monorepos), else the one that ran kit (`npx`, `pnpm dlx`...), else npm.
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

export const MANAGERS = ['pnpm', 'npm', 'yarn', 'bun'];
const LOCKFILES = [
  ['pnpm-lock.yaml', 'pnpm'],
  ['yarn.lock', 'yarn'],
  ['bun.lock', 'bun'],
  ['bun.lockb', 'bun'],
  ['package-lock.json', 'npm'],
];

export function detectPackageManager(targetRoot, userAgent = process.env.npm_config_user_agent ?? '') {
  const pkgFile = join(targetRoot, 'package.json');
  const field = existsSync(pkgFile) ? JSON.parse(readFileSync(pkgFile, 'utf8')).packageManager : undefined;
  const named = typeof field === 'string' ? field.split('@')[0] : null;
  if (MANAGERS.includes(named)) return named;

  for (let dir = targetRoot; ; dir = dirname(dir)) {
    const found = LOCKFILES.find(([file]) => existsSync(join(dir, file)));
    if (found) return found[1];
    if (dirname(dir) === dir) break;
  }
  const agent = userAgent.split('/')[0];
  return MANAGERS.includes(agent) ? agent : 'npm';
}

/** The command that adds `packages` (`name@version`) as dependencies, or dev dependencies. */
export function installCommand(manager, packages, { dev = false } = {}) {
  const verb = manager === 'npm' ? 'install' : 'add';
  const devFlag = { pnpm: '-D', npm: '--save-dev', yarn: '-D', bun: '-d' }[manager];
  return [manager, verb, ...(dev ? [devFlag] : []), ...packages];
}

/** The pnpm-workspace.yaml pnpm reads for this project: the nearest one up, else a new one here. */
export function workspaceFile(targetRoot) {
  for (let dir = targetRoot; ; dir = dirname(dir)) {
    if (existsSync(join(dir, 'pnpm-workspace.yaml'))) return join(dir, 'pnpm-workspace.yaml');
    if (dirname(dir) === dir) return join(targetRoot, 'pnpm-workspace.yaml');
  }
}

/**
 * Approves install scripts for pnpm 11, which fails on unapproved ones: adds `name: true` under
 * `allowBuilds` in pnpm-workspace.yaml. Not `pnpm add --allow-build`, which replaces the whole list
 * and so drops the project's own approvals (esbuild...). A name already listed, approved or denied,
 * is left as it is. Returns the names it added.
 */
export function approveBuilds(targetRoot, names) {
  const file = workspaceFile(targetRoot);
  const text = existsSync(file) ? readFileSync(file, 'utf8') : '';
  const eol = text.includes('\r\n') ? '\r\n' : '\n';
  const lines = text ? text.split(/\r?\n/) : [];
  let at = lines.findIndex((line) => /^allowBuilds:\s*(\{\s*\})?\s*$/.test(line));
  if (at === -1) {
    if (lines.length && lines.at(-1) === '') lines.pop();
    lines.push('allowBuilds:');
    at = lines.length - 1;
  } else {
    lines[at] = 'allowBuilds:';
  }
  let end = at + 1;
  while (end < lines.length && /^\s+\S/.test(lines[end])) end++;
  const listed = new Set(lines.slice(at + 1, end).map((line) => line.trim().split(':')[0].replace(/^['"]|['"]$/g, '')));
  const indent = lines[at + 1]?.match(/^(\s+)\S/)?.[1] ?? '  ';
  const added = names.filter((name) => !listed.has(name));
  if (!added.length) return [];
  lines.splice(end, 0, ...added.map((name) => `${indent}${name}: true`));
  writeFileSync(file, `${lines.join(eol).replace(/(\r?\n)*$/, '')}${eol}`);
  return added;
}

/** The command that uninstalls `packages`. */
export const removeCommand = (manager, packages) => [manager, manager === 'npm' ? 'uninstall' : 'remove', ...packages];

/** `<manager> run <script>`: the same for all four. */
export const runScript = (manager, script) => [manager, 'run', script];

export const defaultRun = (command, cwd) => spawnSync(command[0], command.slice(1), { cwd, stdio: 'inherit', shell: process.platform === 'win32' }).status;

/**
 * Installs the dependencies, then the dev dependencies. Returns the commands that ran and the
 * first one that failed (then nothing after it runs). `run` is replaceable for tests.
 */
export function installPackages({ targetRoot, deps = [], devDeps = [], allowBuilds = [], manager = detectPackageManager(targetRoot), run = defaultRun }) {
  if (manager === 'pnpm' && allowBuilds.length) approveBuilds(targetRoot, allowBuilds);
  const commands = [
    ...(deps.length ? [installCommand(manager, deps)] : []),
    ...(devDeps.length ? [installCommand(manager, devDeps, { dev: true })] : []),
  ];
  const ran = [];
  for (const command of commands) {
    ran.push(command);
    if (run(command, targetRoot) !== 0) return { manager, ran, failed: command };
  }
  return { manager, ran, failed: null };
}
