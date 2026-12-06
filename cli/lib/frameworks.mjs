// The kit has one starter per framework. This file knows which frameworks exist, turns the kit
// config into the flat settings of one of them, and decides which one a project uses.
import { existsSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { KitError } from './install.mjs';
import { LOCK_FILE } from './lock.mjs';

export const FRAMEWORKS = ['vue', 'react'];

const checkName = (name) => {
  if (!FRAMEWORKS.includes(name)) throw new KitError(`Unknown framework "${name}". Pick from: ${FRAMEWORKS.join(', ')}`);
  return name;
};

/** The settings of one framework (source, app files, lint...) with the shared `core` next to them. */
export function resolveConfig(config, name) {
  checkName(name);
  const framework = config.frameworks?.[name];
  if (!framework) throw new KitError(`kit.config.mjs has no settings for ${name}.`);
  return { ...framework, framework: name, core: config.core };
}

/** The starter source of one framework, absolute. `home` is the folder of kit.config.mjs. */
export const sourceOf = (config, name, home) => resolve(home, resolveConfig(config, name).source);

/** The item descriptions of a framework: what both share, then what only it has. */
export const descriptionsFor = (descriptions, name) => ({ ...descriptions.common, ...descriptions[name] });

const readJson = (file) => JSON.parse(readFileSync(file, 'utf8'));

/**
 * Which framework a project uses: `--framework`, else the one `kit init` or `kit add` recorded in
 * kit.lock.json, else the one its package.json depends on. A project with files in its lock and no
 * recorded framework was set up before the kit had React: it is a Vue project.
 */
export function detectFramework(targetRoot, flag) {
  const lockFile = join(targetRoot, LOCK_FILE);
  const lock = existsSync(lockFile) ? readJson(lockFile) : null;
  if (flag) {
    checkName(flag);
    if (lock?.framework && lock.framework !== flag) {
      throw new KitError(`This project uses the ${lock.framework} kit (kit.lock.json), not ${flag}. Remove kit.lock.json only if you really switched frameworks.`);
    }
    return flag;
  }
  if (lock?.framework) return checkName(lock.framework);

  const pkgFile = join(targetRoot, 'package.json');
  const deps = existsSync(pkgFile) ? { ...readJson(pkgFile).dependencies, ...readJson(pkgFile).devDependencies } : {};
  const uses = FRAMEWORKS.filter((name) => deps[name]);
  if (uses.length === 1) return uses[0];
  if (!uses.length && lock && Object.keys(lock.files ?? {}).length) return 'vue';
  throw new KitError(
    uses.length
      ? `${pkgFile} depends on ${uses.join(' and ')}. Say which kit you want: --framework ${FRAMEWORKS.join('|')}`
      : `Cannot tell the framework: ${existsSync(pkgFile) ? 'package.json has neither react nor vue' : `no package.json in ${targetRoot}`}. Pass --framework ${FRAMEWORKS.join('|')}`
  );
}
