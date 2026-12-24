// Plans and applies the installation of registry items into another project.
import { existsSync, mkdirSync, readFileSync, writeFileSync, statSync } from 'node:fs';
import { dirname, join, posix } from 'node:path';
import { syncRegistry } from './fieldRegistry.mjs';
import { readLock, recordInstalled } from './lock.mjs';
import { rewriteToPackage } from './core.mjs';
import { KitError } from './errors.mjs';
import { placeFile, resolveLayout, rewriteForLayout } from './layouts.mjs';

export { KitError };

const byName = (registry) => new Map(registry.items.map((item) => [item.name, item]));

/** The requested items plus everything they need, each once, dependencies first. */
export function resolveClosure(registry, names) {
  const items = byName(registry);
  const ordered = [];
  const seen = new Set();

  const visit = (name, requestedBy) => {
    if (seen.has(name)) return;
    const item = items.get(name);
    if (!item) {
      const close = [...items.keys()].filter((n) => n.includes(name.split('/').pop() ?? '')).slice(0, 5);
      const hint = close.length ? ` Did you mean: ${close.join(', ')}?` : '';
      throw new KitError(`Unknown item "${name}"${requestedBy ? ` (needed by ${requestedBy})` : ''}.${hint}`);
    }
    seen.add(name);
    item.registryDependencies.forEach((dep) => visit(dep, name));
    ordered.push(item);
  };

  names.forEach((name) => visit(name));
  return ordered;
}

const sameContent = (text, target) => text.replace(/\r\n/g, '\n') === readFileSync(target, 'utf8').replace(/\r\n/g, '\n');

/** `^8.21.3`, `~8.0.0` and `8.21.3` give 8; `^0.7.1` gives 0.7 (a 0.x minor is breaking). Null when it is no plain range. */
function majorOf(range) {
  const match = /^[\^~>=\s]*(\d+)(?:\.(\d+))?/.exec(range ?? '');
  if (!match) return null;
  return match[1] === '0' ? `0.${match[2] ?? 0}` : match[1];
}

/** What installing would do. Reads the source and the target; writes nothing. */
export function planInstall({ registry, names, sourceRoot, targetRoot, srcDir = 'src', layout: layoutName }) {
  const lock = readLock(targetRoot);
  if (layoutName && lock.layout && layoutName !== lock.layout && Object.keys(lock.files).length) {
    throw new KitError(`This project uses the "${lock.layout}" layout; files were installed with it. Remove kit.lock.json's files first to switch to "${layoutName}".`);
  }
  const layout = resolveLayout(layoutName ?? lock.layout ?? undefined);
  const items = resolveClosure(registry, names);
  // Ambient typings are not imported by anything, so a component install brings them along.
  if (items.some((i) => i.type === 'component')) {
    for (const item of registry.items.filter((i) => i.ambient && !items.includes(i))) items.unshift(item);
  }
  const targetSrc = join(targetRoot, srcDir);

  // The core items are never copied: every project gets them from the core package, and the
  // copies the kit writes import them from there. The package is added with the other npm packages.
  const core = registry.core ?? null;
  const viaPackage = core ? items.filter((i) => core.items.includes(i.name)).map((i) => i.name) : [];

  const files = items
    .filter((item) => !viaPackage.includes(item.name))
    .flatMap((item) =>
      item.files.map((file) => {
        const from = join(sourceRoot, file);
        if (!existsSync(from)) throw new KitError(`Registry lists ${file} but it is missing from the source. Run "kit build".`);
        const rel = placeFile(layout, file);
        const to = join(targetSrc, rel);
        const raw = readFileSync(from, 'utf8');
        const code = /\.(ts|tsx|vue)$/.test(file);
        const viaCore = core && code ? rewriteToPackage(raw, core, file) : raw;
        const text = code ? rewriteForLayout(viaCore, layout, file) : viaCore;
        const status = !existsSync(to) ? 'new' : sameContent(text, to) ? 'identical' : 'differs';
        return { item: item.name, file, rel, from, to, status, text };
      })
    );

  const packageFile = join(targetRoot, 'package.json');
  const declaredRanges = existsSync(packageFile)
    ? (() => {
        const pkg = JSON.parse(readFileSync(packageFile, 'utf8'));
        return { ...pkg.dependencies, ...pkg.devDependencies };
      })()
    : {};
  const declared = new Set(Object.keys(declaredRanges));
  const npm = [...new Set([...items.flatMap((i) => i.dependencies), ...(viaPackage.length ? [core.package] : [])])].sort();
  const packages = core?.version ? { ...registry.packages, [core.package]: `^${core.version}` } : (registry.packages ?? {});

  return {
    framework: registry.framework ?? null,
    layout: layout.name,
    layoutDef: layout,
    items,
    files,
    core,
    viaPackage,
    barrels: [...new Set(items.flatMap((i) => i.barrels))].sort(),
    registries: registry.registries ?? [],
    npm: {
      all: npm,
      missing: npm.filter((name) => !declared.has(name)),
      versions: packages,
      // Packages the project already has, at another major than the tested version (a breaking release).
      mismatched: npm
        .filter((name) => declared.has(name) && packages[name])
        .filter((name) => majorOf(declaredRanges[name]) !== majorOf(packages[name]))
        .map((name) => ({ name, yours: declaredRanges[name], starter: packages[name] })),
      packageJson: existsSync(packageFile),
    },
    // Build-time packages nothing imports (Tailwind plugin, icon set), needed once styled components are in.
    tooling: items.some((i) => i.type === 'component' || i.type === 'tokens')
      ? (registry.tooling ?? []).filter((name) => !declared.has(name) && !npm.includes(name))
      : [],
    appBound: items.filter((i) => i.appBound).map((i) => ({ name: i.name, why: i.appBoundReason })),
    requested: names,
  };
}

// One re-export statement, which may span lines (`export {\n  a,\n  b,\n} from './x';`).
const EXPORT_STATEMENT = /^[ \t]*export\s+(?:type\s+)?(?:\*|\{[^}]*\})(?:\s+as\s+\w+)?\s+from\s+['"](\.[^'"]*)['"][ \t]*;?/gm;
const flat = (statement) => statement.replace(/\s+/g, ' ').trim();

/** Export statements of the source barrel that point at installed files. */
export function barrelLines({ sourceRoot, barrel, installed }) {
  const text = readFileSync(join(sourceRoot, barrel), 'utf8').replace(/\r\n/g, '\n');
  const dir = posix.dirname(barrel);
  const resolves = (spec) => {
    const base = posix.normalize(posix.join(dir, spec));
    return [base, `${base}.ts`, `${base}.tsx`, `${base}.vue`, `${base}/index.ts`, `${base}/index.tsx`].some((candidate) => installed.has(candidate));
  };
  return [...text.matchAll(EXPORT_STATEMENT)].filter((match) => resolves(match[1])).map((match) => match[0].trim());
}

/**
 * Writes the files and adds the barrel lines. Skips files that differ unless `overwrite`, which is
 * a boolean or a function that decides per file (`kit update` replaces only the unedited ones).
 */
export function applyInstall(plan, { sourceRoot, targetRoot, srcDir = 'src', overwrite = false, dryRun = false }) {
  const replaces = typeof overwrite === 'function' ? overwrite : () => overwrite;
  const written = [];
  const skipped = [];
  for (const entry of plan.files) {
    if (entry.status === 'identical') continue;
    if (entry.status === 'differs' && !replaces(entry)) {
      skipped.push(entry);
      continue;
    }
    written.push(entry);
    if (dryRun) continue;
    mkdirSync(dirname(entry.to), { recursive: true });
    writeFileSync(entry.to, entry.text);
  }

  if (!dryRun) recordInstalled(targetRoot, plan.files, { overwrite: replaces, framework: plan.framework, layout: plan.layout, core: plan.viaPackage });

  const installed = new Set(plan.files.map((f) => f.file));
  const targetSrc = join(targetRoot, srcDir);

  // Registry files (the `Field` object) list components one by one: write only the installed ones.
  const place = (path) => placeFile(plan.layoutDef, path);
  const present = { has: (path) => installed.has(path) || existsSync(join(targetSrc, place(path))) };
  const registriesSynced = [];
  for (const file of plan.registries) {
    const result = syncRegistry({ sourceRoot, targetSrc, file, targetFile: place(file), present, dryRun });
    if (result.added.length || result.unmergeable) registriesSynced.push({ file, rel: place(file), ...result });
    if (result.added.length || existsSync(join(targetSrc, place(file)))) installed.add(file);
  }

  const barrelsAdded = [];
  for (const barrel of plan.barrels) {
    const lines = barrelLines({ sourceRoot, barrel, installed });
    const target = join(targetRoot, srcDir, place(barrel));
    const existing = existsSync(target) ? readFileSync(target, 'utf8') : '';
    const known = new Set([...existing.replace(/\r\n/g, '\n').matchAll(EXPORT_STATEMENT)].map((match) => flat(match[0])));
    const missing = lines.filter((line) => !known.has(flat(line)));
    if (!missing.length) continue;
    barrelsAdded.push({ barrel, rel: place(barrel), lines: missing });
    if (dryRun) continue;
    mkdirSync(dirname(target), { recursive: true });
    const eol = existing.includes('\r\n') ? '\r\n' : '\n';
    const body = existing && !existing.endsWith('\n') ? existing + eol : existing;
    writeFileSync(target, body + missing.join('\n').replace(/\n/g, eol) + eol);
  }

  return { written, skipped, barrelsAdded, registriesSynced, dryRun };
}

export const isDirectory = (path) => existsSync(path) && statSync(path).isDirectory();
