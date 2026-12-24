// `kit update`: brings the installed items to the current kit. A file still as the kit installed it
// (its hash matches kit.lock.json) is replaced by the new version; a file you edited is kept and
// listed. Files the kit no longer ships are removed when unedited (the same rule as above).
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { KitError, applyInstall, planInstall } from './install.mjs';
import { LOCK_FILE, findObsolete, hashText, pruneObsolete, readLock } from './lock.mjs';

/** The items with at least one file in the lock. */
export function installedItems(registry, lock) {
  return registry.items.filter((item) => item.files.some((file) => lock.files[file]));
}

export function planUpdate({ registry, sourceRoot, targetRoot, srcDir = 'src' }) {
  if (!existsSync(join(targetRoot, LOCK_FILE))) {
    throw new KitError(`${LOCK_FILE} not found in ${targetRoot}. Nothing was installed with "kit add" here.`);
  }
  const lock = readLock(targetRoot);
  const names = installedItems(registry, lock).map((item) => item.name);
  const plan = names.length ? planInstall({ registry, names, sourceRoot, targetRoot, srcDir, layout: lock.layout ?? undefined }) : null;

  // A differing file is outdated when it is still the copy the kit wrote, else it is yours. Decided
  // here, before anything is written: after the write every replaced file would look edited.
  const differing = plan?.files.filter((entry) => entry.status === 'differs') ?? [];
  const outdated = differing.filter((entry) => lock.files[entry.file] === hashText(readFileSync(entry.to, 'utf8')));
  const replace = new Set(outdated.map((entry) => entry.file));
  return {
    plan,
    names,
    unedited: (entry) => replace.has(entry.file),
    outdated,
    edited: differing.filter((entry) => !replace.has(entry.file)),
    added: plan?.files.filter((entry) => entry.status === 'new') ?? [],
  };
}

export function applyUpdate(update, { registry, sourceRoot, targetRoot, srcDir = 'src', dryRun = false }) {
  const result = update.plan
    ? applyInstall(update.plan, { sourceRoot, targetRoot, srcDir, overwrite: update.unedited, dryRun })
    : null;
  const obsolete = dryRun
    ? findObsolete({ targetRoot, srcDir, registry })
    : pruneObsolete({ targetRoot, srcDir, registry });
  return { result, obsolete };
}
