// `kit.lock.json` in the project: the files `add` installed, with a hash of each as installed. It lets
// a later run tell which of them the kit has stopped shipping (a renamed or removed file), and
// whether you changed them since, so `kit prune` removes only unmodified copies.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync, rmSync, rmdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { placeFile, resolveLayout } from './layouts.mjs';

export const LOCK_FILE = 'kit.lock.json';

/** Line endings do not count: a CRLF checkout of an unchanged file has the same hash. */
export const hashText = (text) => createHash('sha256').update(text.replace(/\r\n/g, '\n')).digest('hex');
const hashFile = (path) => hashText(readFileSync(path, 'utf8'));

/**
 * `framework`: the kit (vue or react) the project uses, once `kit init` or `kit add` ran.
 * `files`: src files by path under src/. `project`: files outside src/ (agent rules, lint config)
 * by path from the project root, each `{ hash, kind }`. `agents`: the agents `kit init --agent` set up.
 */
export function readLock(targetRoot) {
  const file = join(targetRoot, LOCK_FILE);
  if (!existsSync(file)) return { version: 1, framework: null, files: {}, project: {}, agents: [] };
  const lock = JSON.parse(readFileSync(file, 'utf8'));
  return { version: 1, framework: lock.framework ?? null, ...(lock.layout ? { layout: lock.layout } : {}), ...(lock.core?.length ? { core: lock.core } : {}), files: lock.files ?? {}, project: lock.project ?? {}, agents: lock.agents ?? [] };
}

const sorted = (object) => Object.fromEntries(Object.entries(object).sort(([a], [b]) => a.localeCompare(b)));

export function writeLock(targetRoot, lock) {
  const out = { version: 1, ...(lock.framework ? { framework: lock.framework } : {}), ...(lock.layout && lock.layout !== 'standard' ? { layout: lock.layout } : {}), files: sorted(lock.files) };
  if (lock.core?.length) out.core = [...new Set(lock.core)].sort();
  if (lock.agents?.length) out.agents = [...lock.agents].sort();
  if (Object.keys(lock.project ?? {}).length) out.project = sorted(lock.project);
  writeFileSync(join(targetRoot, LOCK_FILE), JSON.stringify(out, null, 2) + '\n');
}

/** Records the files `add` wrote or found identical. A file you changed and kept is not recorded. */
export function recordInstalled(targetRoot, entries, { overwrite, framework = null, layout = null, core = [] }) {
  const replaces = typeof overwrite === 'function' ? overwrite : () => overwrite;
  const lock = readLock(targetRoot);
  if (framework) lock.framework = framework;
  if (layout) lock.layout = layout;
  // Core items are never copied; the lock remembers them so their agent rules still follow.
  if (core.length) lock.core = [...new Set([...(lock.core ?? []), ...core])];
  for (const entry of entries) {
    if (entry.status === 'differs' && !replaces(entry)) continue;
    lock.files[entry.file] = hashText(entry.text);
  }
  writeLock(targetRoot, lock);
}

/**
 * Files the lock lists that the registry no longer ships:
 * `removable` are unchanged since install, `modified` you edited, `gone` are already deleted.
 */
export function findObsolete({ targetRoot, srcDir = 'src', registry }) {
  const lock = readLock(targetRoot);
  const layout = resolveLayout(lock.layout ?? undefined);
  // Core items are never copied any more: an old copy counts as no longer shipped (it is deleted
  // when unedited), and the copies that import it now import the package.
  const inCore = new Set(registry.core?.items ?? []);
  const shipped = new Set(registry.items.filter((item) => !inCore.has(item.name)).flatMap((item) => item.files));
  const coreFiles = new Set(registry.items.filter((item) => inCore.has(item.name)).flatMap((item) => item.files));
  const found = { removable: [], modified: [], gone: [], coreFiles, tracked: Object.keys(lock.files).length };

  for (const [file, hash] of Object.entries(lock.files)) {
    if (shipped.has(file)) continue;
    const path = join(targetRoot, srcDir, placeFile(layout, file));
    if (!existsSync(path)) found.gone.push(file);
    else if (hashFile(path) === hash) found.removable.push(file);
    else found.modified.push(file);
  }
  return found;
}

export function removeEmptyFolders(from, stopAt) {
  for (let dir = dirname(from); dir.startsWith(stopAt) && dir !== stopAt; dir = dirname(dir)) {
    if (!existsSync(dir) || readdirSync(dir).length) return;
    rmdirSync(dir);
  }
}

/** Deletes the unmodified obsolete files, forgets the ones already gone, and keeps edited ones. */
export function pruneObsolete({ targetRoot, srcDir = 'src', registry, dryRun = false }) {
  const found = findObsolete({ targetRoot, srcDir, registry });
  if (dryRun) return found;

  const lock = readLock(targetRoot);
  const layout = resolveLayout(lock.layout ?? undefined);
  const srcRoot = join(targetRoot, srcDir);
  for (const file of found.removable) {
    rmSync(join(srcRoot, placeFile(layout, file)));
    removeEmptyFolders(join(srcRoot, placeFile(layout, file)), srcRoot);
    delete lock.files[file];
  }
  for (const file of found.gone) delete lock.files[file];
  writeLock(targetRoot, lock);
  return found;
}
