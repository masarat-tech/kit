// A published CLI cannot read the starter, so it carries the files it copies. `kit bundle` writes
// every file `add` can read (item files, barrels, registry files) into `files/` next to registry.json.
import { copyFileSync, existsSync, mkdirSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';

export const BUNDLE_DIR = 'files';

/** Every source file `add` may read, relative to the source root. */
export function bundledFiles(registry) {
  const files = new Set([...(registry.registries ?? [])]);
  for (const item of registry.items) {
    item.files.forEach((file) => files.add(file));
    item.barrels.forEach((file) => files.add(file));
  }
  return [...files].sort();
}

/** Copies the files into `outDir` (replacing what was there). Throws when the source lacks one. */
export function writeBundle({ registry, sourceRoot, outDir }) {
  const files = bundledFiles(registry);
  const missing = files.filter((file) => !existsSync(join(sourceRoot, file)));
  if (missing.length) throw new Error(`The source lacks ${missing.length} file(s) the registry lists: ${missing.slice(0, 5).join(', ')}. Run "kit build".`);

  rmSync(outDir, { recursive: true, force: true });
  for (const file of files) {
    const to = join(outDir, file);
    mkdirSync(dirname(to), { recursive: true });
    copyFileSync(join(sourceRoot, file), to);
  }
  return files.length;
}
