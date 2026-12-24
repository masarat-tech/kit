// Reads a gzipped tar archive (what GitHub serves) and writes part of it to a folder, with no
// dependency. Every entry path is checked: nothing leaves the destination, and links are ignored.
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, posix, resolve, sep } from 'node:path';
import { gunzipSync } from 'node:zlib';
import { KitError } from './errors.mjs';

export const MAX_BYTES = 300 * 1024 * 1024;
const text = (buffer, start, length) => buffer.toString('utf8', start, start + length).replace(/\0.*$/s, '');
const octal = (buffer, start, length) => parseInt(text(buffer, start, length).trim() || '0', 8);

/** The entries of a tar: `{ path, type: 'file' | 'dir', data }`, links and metadata left out. */
export function* readTar(tar) {
  let offset = 0;
  let longPath = null;
  while (offset + 512 <= tar.length) {
    if (tar.subarray(offset, offset + 512).every((byte) => byte === 0)) return;
    const size = octal(tar, offset + 124, 12);
    const kind = text(tar, offset + 156, 1) || '0';
    const prefix = text(tar, offset + 345, 155);
    const name = text(tar, offset, 100);
    const data = tar.subarray(offset + 512, offset + 512 + size);
    offset += 512 + Math.ceil(size / 512) * 512;
    if (offset > tar.length + 512) throw new KitError('The archive is cut short.');

    if (kind === 'g') continue;
    if (kind === 'x') {
      const match = /\d+ path=([^\n]*)\n/.exec(data.toString('utf8'));
      if (match) longPath = match[1];
      continue;
    }
    if (kind === 'L') {
      longPath = data.toString('utf8').replace(/\0.*$/s, '');
      continue;
    }
    const path = longPath ?? (prefix ? `${prefix}/${name}` : name);
    longPath = null;
    if (kind === '0') yield { path, type: 'file', data };
    else if (kind === '5') yield { path, type: 'dir', data };
  }
}

/**
 * Extracts the archive into `dest`. The first path part is dropped (GitHub wraps everything in
 * `repo-ref/`); `only` keeps one folder of it, which becomes the root. `skip` says which names to leave out.
 */
export function extractTarball(gz, dest, { only = '', skip = () => false } = {}) {
  const tar = gunzipSync(gz, { maxOutputLength: MAX_BYTES });
  const root = resolve(dest);
  const wanted = only.replace(/^\/+|\/+$/g, '');
  let count = 0;
  for (const entry of readTar(tar)) {
    const parts = entry.path.split('/').filter(Boolean).slice(1);
    const rel = parts.join('/');
    if (!rel || (wanted && !rel.startsWith(`${wanted}/`))) continue;
    const inside = wanted ? rel.slice(wanted.length + 1) : rel;
    if (!inside) continue;
    if (posix.isAbsolute(inside) || inside.split('/').includes('..') || entry.path.includes('\\')) throw new KitError(`The archive has an unsafe path: ${entry.path}`);
    if (inside.split('/').some(skip)) continue;
    const to = resolve(root, ...inside.split('/'));
    if (to !== root && !to.startsWith(root + sep)) throw new KitError(`The archive has an unsafe path: ${entry.path}`);
    if (entry.type === 'dir') {
      mkdirSync(to, { recursive: true });
      continue;
    }
    mkdirSync(dirname(to), { recursive: true });
    writeFileSync(to, entry.data);
    count++;
  }
  if (!count) throw new KitError(`Nothing found${wanted ? ` under "${wanted}"` : ''} in the archive.`);
  return count;
}
