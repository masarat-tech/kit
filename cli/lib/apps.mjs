// Apps of a monorepo (Turborepo + pnpm workspaces): add one from an architecture, remove one, list
// them. This replaces the add-tenant and remove-tenant scripts the monorepo starters carried.
import { cpSync, existsSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { KitError } from './errors.mjs';
import { SKIPPED, fetchTemplate } from './fetchTemplate.mjs';

/** The architectures of an app: the folder in `apps/` it is copied from and the names that select it. */
export const APP_ARCHS = {
  base: { dir: 'base-template', label: 'Vite SPA, organised by technical concern', aliases: ['base', 'base-template', 'spa', 'vite', 'dashboard', 'standard'] },
  'domain-driven': { dir: 'domain-driven', label: 'Vite SPA split into domains', aliases: ['domain-driven', 'domain', 'ddd'] },
  website: { dir: 'website', label: 'SSR website (Nuxt for Vue, Next for React)', aliases: ['website', 'web', 'nuxt', 'next', 'ssr'] },
};
const PROTECTED = Object.values(APP_ARCHS).map((a) => a.dir);
const RESERVED = [...PROTECTED, 'core', 'ui', 'locales', 'eslint-config', 'tsconfig', 'shared'];
const DEFAULT_PORT = { vite: 5173, nuxt: 3000, next: 3000 };

export const archOf = (input = 'base') => {
  const key = input.trim().toLowerCase();
  const found = Object.entries(APP_ARCHS).find(([, a]) => a.aliases.includes(key));
  if (!found) throw new KitError(`Unknown app architecture "${input}". Choose one of: ${Object.keys(APP_ARCHS).join(', ')}.`);
  return found[0];
};

const readJson = (file) => JSON.parse(readFileSync(file, 'utf8'));
const writeJson = (file, data) => writeFileSync(file, `${JSON.stringify(data, null, 2)}\n`);

/** The monorepo root at or above `start`, or null: a pnpm-workspace.yaml next to a turbo.json. */
export function findMonorepo(start) {
  for (let dir = resolve(start); ; dir = dirname(dir)) {
    if (existsSync(join(dir, 'pnpm-workspace.yaml')) && existsSync(join(dir, 'turbo.json'))) return dir;
    if (dirname(dir) === dir) return null;
  }
}

/** Which dev server an app runs, from its package.json. */
export function kindOf(pkg) {
  const deps = { ...pkg.dependencies, ...pkg.devDependencies };
  return deps.nuxt ? 'nuxt' : deps.next ? 'next' : 'vite';
}

/** The port in the app's `dev` script (`--port 3005`, `-p 3005`), else the server's default. */
export function portOf(pkg) {
  const match = /(?:--port|-p)[ =](\d+)/.exec(pkg.scripts?.dev ?? '');
  return match ? Number(match[1]) : DEFAULT_PORT[kindOf(pkg)];
}

export function listApps(root) {
  const appsDir = join(root, 'apps');
  if (!existsSync(appsDir)) return [];
  return readdirSync(appsDir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && existsSync(join(appsDir, entry.name, 'package.json')))
    .map((entry) => {
      const pkg = readJson(join(appsDir, entry.name, 'package.json'));
      return { dir: entry.name, name: pkg.name, kind: kindOf(pkg), port: portOf(pkg), protected: PROTECTED.includes(entry.name) };
    });
}

/** The lowest port from 3000 that no app of the monorepo uses. */
export function freePort(apps) {
  const used = new Set(apps.map((app) => app.port));
  let port = 3000;
  while (used.has(port)) port++;
  return port;
}

export function setPort(pkg, port) {
  for (const name of ['dev', 'start', 'preview']) {
    const script = pkg.scripts?.[name];
    if (!script || !/^(vite|nuxt|next)\b/.test(script)) continue;
    pkg.scripts[name] = `${script.replace(/\s+(?:--port|-p)[ =]\d+/, '')} --port ${port}`;
  }
}

export function validateName(raw) {
  const name = raw.replace(/^@workspace\//, '').replace(/^apps\//, '').trim();
  if (!/^[a-z0-9][a-z0-9-_]*$/i.test(name)) throw new KitError(`Invalid app name "${raw}". Use letters, digits, hyphens or underscores.`);
  if (RESERVED.includes(name.toLowerCase())) throw new KitError(`"${name}" is a reserved name (an app template or a package of the monorepo).`);
  return name;
}

/** The framework of a monorepo, from the apps' dependencies. */
export function monorepoFramework(root) {
  const apps = join(root, 'apps');
  const deps = existsSync(apps)
    ? readdirSync(apps).flatMap((dir) => (existsSync(join(apps, dir, 'package.json')) ? Object.keys({ ...readJson(join(apps, dir, 'package.json')).dependencies }) : []))
    : [];
  return deps.some((d) => d === 'react' || d === 'next') ? 'react' : 'vue';
}

/**
 * Creates `apps/<name>` from the template app of the architecture: the monorepo's own copy when it
 * has one, else the one in the examples repo. Renames the package, sets the port and adds the root scripts.
 */
export async function addApp({ root, name, arch, port, source, ref, template }) {
  const apps = listApps(root);
  const target = join(root, 'apps', name);
  if (existsSync(target)) throw new KitError(`apps/${name} already exists.`);
  if (apps.some((app) => app.port === port)) throw new KitError(`Port ${port} is used by ${apps.find((a) => a.port === port).name}.`);
  const dir = APP_ARCHS[arch].dir;
  const local = join(root, 'apps', dir);

  try {
    if (existsSync(local)) cpSync(local, target, { recursive: true, filter: (path) => !SKIPPED.has(basename(path)) });
    else await fetchTemplate(template, target, { source, ref, subPath: `apps/${dir}` });

    const file = join(target, 'package.json');
    const pkg = readJson(file);
    pkg.name = `@workspace/${name}`;
    for (const shared of ['core', 'ui', 'locales']) {
      if (existsSync(join(root, 'packages', shared))) pkg.dependencies = { ...pkg.dependencies, [`@workspace/${shared}`]: 'workspace:*' };
    }
    setPort(pkg, port);
    writeJson(file, pkg);

    const env = join(target, '.env');
    if (existsSync(env)) writeFileSync(env, readFileSync(env, 'utf8').replace(/VITE_APP_TITLE=.*/, `VITE_APP_TITLE=${name.toUpperCase()}`));

    const rootFile = join(root, 'package.json');
    const rootPkg = readJson(rootFile);
    rootPkg.scripts = { ...rootPkg.scripts, [`dev:${name}`]: `pnpm --filter @workspace/${name} dev`, [`build:${name}`]: `pnpm --filter @workspace/${name} build` };
    writeJson(rootFile, rootPkg);
  } catch (error) {
    rmSync(target, { recursive: true, force: true });
    throw error;
  }
  return { dir: `apps/${name}`, port, kind: kindOf(readJson(join(target, 'package.json'))) };
}

export function removeApp({ root, name }) {
  if (PROTECTED.includes(name.toLowerCase())) throw new KitError(`"${name}" is one of the three template apps and cannot be removed.`);
  const apps = join(root, 'apps');
  const target = resolve(apps, name);
  if (!target.startsWith(apps + '/') && !target.startsWith(apps + '\\')) throw new KitError('Invalid app path.');
  if (!existsSync(target)) throw new KitError(`apps/${name} not found.`);
  rmSync(target, { recursive: true, force: true });
  const rootFile = join(root, 'package.json');
  const rootPkg = readJson(rootFile);
  const removed = Object.keys(rootPkg.scripts ?? {}).filter((key) => /^(dev|build|preview|analyze):/.test(key) && key.endsWith(`:${name}`));
  for (const key of removed) delete rootPkg.scripts[key];
  if (removed.length) writeJson(rootFile, rootPkg);
  return { scripts: removed };
}
