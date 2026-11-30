// Installs the packages kit items need, with the project's own package manager. Which one: the
// `packageManager` field of package.json, else the lockfile (in the project or a parent folder, for
// monorepos), else the one that ran kit (`npx`, `pnpm dlx`...), else npm.
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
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

/**
 * The command that adds `packages` (`name@version`) as dependencies, or dev dependencies.
 * `allowBuilds` are approved for pnpm, which otherwise fails on their install scripts.
 */
export function installCommand(manager, packages, { dev = false, allowBuilds = [] } = {}) {
  const verb = manager === 'npm' ? 'install' : 'add';
  const devFlag = { pnpm: '-D', npm: '--save-dev', yarn: '-D', bun: '-d' }[manager];
  const approve = manager === 'pnpm' ? allowBuilds.map((name) => `--allow-build=${name}`) : [];
  return [manager, verb, ...(dev ? [devFlag] : []), ...approve, ...packages];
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
  const commands = [
    ...(deps.length ? [installCommand(manager, deps, { allowBuilds })] : []),
    ...(devDeps.length ? [installCommand(manager, devDeps, { dev: true, allowBuilds })] : []),
  ];
  const ran = [];
  for (const command of commands) {
    ran.push(command);
    if (run(command, targetRoot) !== 0) return { manager, ran, failed: command };
  }
  return { manager, ran, failed: null };
}
