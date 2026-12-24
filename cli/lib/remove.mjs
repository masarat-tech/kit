// `kit remove <item...>`: takes installed items out of a project. A file still as the kit wrote it
// (its hash matches kit.lock.json) is deleted; a file you edited stays and is listed. An item that
// another installed item needs is refused. Barrel lines and registry entries that point at deleted
// files go too. Packages are never uninstalled: the ones no kit item uses any more are listed.
import { existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join, posix } from 'node:path';
import { pruneRegistry } from './fieldRegistry.mjs';
import { placeFile, resolveLayout } from './layouts.mjs';
import { KitError, resolveClosure } from './install.mjs';
import { LOCK_FILE, hashText, readLock, removeEmptyFolders, writeLock } from './lock.mjs';
import { installedItems } from './update.mjs';

const EXPORT_STATEMENT = /^[ \t]*export\s+(?:type\s+)?(?:\*|\{[^}]*\})(?:\s+as\s+\w+)?\s+from\s+['"](\.[^'"]*)['"][ \t]*;?[ \t]*\n?/gm;

export function planRemove({ registry, targetRoot, srcDir = 'src', names }) {
  if (!existsSync(join(targetRoot, LOCK_FILE))) throw new KitError(`${LOCK_FILE} not found in ${targetRoot}. Nothing was installed with "kit add" here.`);
  const lock = readLock(targetRoot);
  const installed = installedItems(registry, lock).filter((item) => !item.ambient);
  const installedNames = new Set(installed.map((item) => item.name));
  const missing = names.filter((name) => !installedNames.has(name));
  if (missing.length) throw new KitError(`Not installed here: ${missing.join(', ')}. See what is installed with kit diff.`);

  const removing = new Set(names);
  const remaining = installed.filter((item) => !removing.has(item.name));
  const needs = (item) => new Set(resolveClosure(registry, [item.name]).map((i) => i.name).filter((n) => n !== item.name));
  const blocked = names
    .map((name) => ({ name, by: remaining.filter((item) => needs(item).has(name)).map((item) => item.name) }))
    .filter((entry) => entry.by.length);
  if (blocked.length) {
    throw new KitError(
      `Still needed:\n${blocked.map((b) => `  ${b.name} is used by ${b.by.join(', ')}`).join('\n')}\nRemove those too, in the same command, or keep it.`
    );
  }

  const layout = resolveLayout(lock.layout ?? undefined);
  const files = names.flatMap((name) => registry.items.find((i) => i.name === name).files);
  const classify = (file) => {
    const path = join(targetRoot, srcDir, placeFile(layout, file));
    if (!existsSync(path)) return 'gone';
    if (!lock.files[file]) return 'untracked';
    return lock.files[file] === hashText(readFileSync(path, 'utf8')) ? 'remove' : 'edited';
  };
  const entries = files.map((file) => ({ file, rel: placeFile(layout, file), status: classify(file) }));

  // Items only the removed ones needed, and packages no remaining kit item uses.
  const neededByRemaining = new Set(remaining.flatMap((item) => [...needs(item)]));
  const orphans = remaining.filter((item) => names.some((name) => needs(registry.items.find((i) => i.name === name)).has(item.name)) && !neededByRemaining.has(item.name));
  const stillUsed = new Set(remaining.flatMap((item) => item.dependencies));
  const packages = [...new Set(names.flatMap((name) => registry.items.find((i) => i.name === name).dependencies))].filter((p) => !stillUsed.has(p)).sort();

  return { names, entries, orphans: orphans.map((item) => item.name), packages };
}

/** Drops the export statements of a barrel that point at deleted files. */
function pruneBarrel(path, barrel, deleted) {
  if (!existsSync(path)) return 0;
  const original = readFileSync(path, 'utf8');
  const eol = original.includes('\r\n') ? '\r\n' : '\n';
  const dir = posix.dirname(barrel);
  let count = 0;
  const text = original.replace(/\r\n/g, '\n').replace(EXPORT_STATEMENT, (statement, spec) => {
    const base = posix.normalize(posix.join(dir, spec));
    const hit = [base, `${base}.ts`, `${base}.tsx`, `${base}.vue`, `${base}/index.ts`, `${base}/index.tsx`].some((candidate) => deleted.has(candidate));
    if (hit) count++;
    return hit ? '' : statement;
  });
  if (count) writeFileSync(path, text.replace(/\n/g, eol));
  return count;
}

export function applyRemove(plan, { registry, sourceRoot, targetRoot, srcDir = 'src', dryRun = false }) {
  const deleted = new Set(plan.entries.filter((e) => e.status === 'remove').map((e) => e.file));
  if (dryRun) return { deleted, barrels: [], registryKeys: [] };
  const srcRoot = join(targetRoot, srcDir);
  const lock = readLock(targetRoot);
  const layout = resolveLayout(lock.layout ?? undefined);
  const place = (file) => placeFile(layout, file);
  for (const file of deleted) {
    rmSync(join(srcRoot, place(file)));
    removeEmptyFolders(join(srcRoot, place(file)), srcRoot);
  }
  // Removed, gone and edited files all leave the lock: an edited one is now yours alone.
  for (const entry of plan.entries) delete lock.files[entry.file];
  writeLock(targetRoot, lock);

  const barrelFiles = [...new Set(plan.names.flatMap((name) => registry.items.find((i) => i.name === name).barrels))];
  const barrels = barrelFiles.map((barrel) => ({ barrel, removed: pruneBarrel(join(srcRoot, place(barrel)), barrel, deleted) })).filter((b) => b.removed);
  const registryKeys = (registry.registries ?? []).flatMap((file) => pruneRegistry({ sourceRoot, targetSrc: srcRoot, file, targetFile: place(file), removed: deleted }).removed);
  return { deleted, barrels, registryKeys };
}
