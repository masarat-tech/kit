// The architectures `kit create` can start from, and the folders `kit app add` can copy.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { KitError } from './errors.mjs';

const home = join(dirname(fileURLToPath(import.meta.url)), '..');
export const loadTemplates = () => JSON.parse(readFileSync(join(home, 'templates.json'), 'utf8'));
export const kitVersion = () => JSON.parse(readFileSync(join(home, 'package.json'), 'utf8')).version;

export const ARCHITECTURES = ['standard', 'domain-driven', 'monorepo', 'nuxt', 'next'];

/** The template for a framework and architecture. Nuxt is Vue only and Next is React only. */
export function findTemplate(data, { framework, arch }) {
  const template = data.templates.find((t) => t.arch === arch && (!framework || t.framework === framework));
  if (template) return template;
  const known = data.templates.filter((t) => t.arch === arch);
  if (known.length) throw new KitError(`"${arch}" is only for ${known.map((t) => t.framework).join(', ')}, not ${framework}.`);
  throw new KitError(`Unknown architecture "${arch}". Choose one of: ${ARCHITECTURES.join(', ')}.`);
}
