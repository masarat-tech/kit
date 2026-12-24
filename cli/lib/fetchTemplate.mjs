// Gets a template folder: from a local checkout (KIT_TEMPLATES_DIR or --source, for offline work
// and tests) or from GitHub at the tag of this kit version, falling back to main with a warning.
import { cpSync, existsSync, mkdirSync } from 'node:fs';
import { basename, join, resolve } from 'node:path';
import { KitError } from './errors.mjs';
import { extractTarball } from './tarball.mjs';
import { kitVersion } from './templates.mjs';

export const SKIPPED = new Set(['node_modules', '.git', 'dist', '.turbo', '.nuxt', '.output', '.next', '.DS_Store', 'graphify-out', 'tsconfig.tsbuildinfo', 'coverage']);
const skip = (name) => SKIPPED.has(name);

/** The folder of a template inside a local checkout: the starters by repo name, examples by path. */
export const localFolder = (template, base) => join(resolve(base), template.path || basename(template.repo));

async function download(url) {
  let response;
  try {
    response = await fetch(url, { headers: { 'user-agent': 'masarat-kit' } });
  } catch (error) {
    throw new KitError(`Could not reach ${url} (${error.message}). Offline? Point KIT_TEMPLATES_DIR at a local checkout.`);
  }
  return response;
}

/**
 * Puts `subPath` of the template (default: all of it) in `dest`. `ref` picks the tag or branch.
 * Returns where it came from.
 */
export async function fetchTemplate(template, dest, { ref, source = process.env.KIT_TEMPLATES_DIR, subPath = '' } = {}) {
  mkdirSync(dest, { recursive: true });
  if (source) {
    const from = join(localFolder(template, source), subPath);
    if (!existsSync(from)) throw new KitError(`${from} not found. KIT_TEMPLATES_DIR / --source must hold a checkout of ${template.repo}.`);
    cpSync(from, dest, { recursive: true, filter: (path) => !skip(basename(path)) });
    return { from, ref: null };
  }
  const refs = ref ? [ref] : [`v${kitVersion()}`, 'main'];
  for (const [index, name] of refs.entries()) {
    const response = await download(`https://codeload.github.com/${template.repo}/tar.gz/${name}`);
    if (response.status === 404 && index < refs.length - 1) continue;
    if (!response.ok) throw new KitError(`GitHub answered ${response.status} for ${template.repo} at ${name}.`);
    if (index > 0) console.warn(`kit: no tag ${refs[0]} in ${template.repo}; using ${name}. The template may be newer than this kit.`);
    extractTarball(Buffer.from(await response.arrayBuffer()), dest, { only: [template.path, subPath].filter(Boolean).join('/'), skip });
    return { from: `${template.repo}@${name}`, ref: name };
  }
  throw new KitError(`${template.repo} could not be downloaded.`);
}
