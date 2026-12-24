// Builds the registry from the import graph of a source project. One item is one unit a project
// can copy in: a component folder (or single component file), a composable, a lib folder, a util.
// Imports are resolved through barrel files, so an item only depends on what it really uses.
import { readdirSync, statSync, readFileSync, existsSync } from 'node:fs';
import { join, dirname, relative, sep, resolve } from 'node:path';

const walk = (dir, out = []) => {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    statSync(path).isDirectory() ? walk(path, out) : out.push(path);
  }
  return out;
};

const IMPORT = /import\s+(type\s+)?([\s\S]*?)\s+from\s+['"]([^'"]+)['"]|import\s+['"]([^'"]+)['"]/g;
// `import('pkg')` of a package (not of `@/...` or a relative file).
const DYNAMIC_PACKAGE_IMPORT = /import\s*\(\s*['"]((?!\.|@\/)[^'"]+)['"]\s*\)/g;
const EXPORT_FROM = /export\s+(type\s+)?(\*|\{[^}]*\})(?:\s+as\s+\w+)?\s+from\s+['"]([^'"]+)['"]/g;

// The kinds of source file a kit item can have: Vue single-file components, TypeScript, React
// components and the stylesheet. Specs are never shipped.
const SOURCE = /\.(vue|ts|tsx|css)$/;
const SPEC = /\.spec\.tsx?$/;
const COMPONENT_EXT = /\.(vue|tsx)$/;

export function buildRegistry({ sourceRoot, app, appBound = {}, ambient = [], tooling = [], registries = [], core = null, descriptions = {}, hooks = { dir: 'composables', type: 'composable' } }) {
  if (!existsSync(sourceRoot)) throw new Error(`Source not found: ${sourceRoot}`);

  const appPatterns = app.map((pattern) => new RegExp(pattern));
  const isApp = (r) => appPatterns.some((re) => re.test(r));
  const rel = (p) => relative(sourceRoot, p).split(sep).join('/');

  const files = walk(sourceRoot).filter((f) => SOURCE.test(f) && !SPEC.test(f));
  const ambientFiles = new Set(ambient);
  const byRel = new Map(files.map((f) => [rel(f), f]));
  // `.d.ts` files are app typings, except the ambient ones the config lists (nothing imports them).
  const kitFiles = [...byRel.keys()].filter((r) => !isApp(r) && (!/\.d\.ts$/.test(r) || ambientFiles.has(r)));
  const read = (r) => readFileSync(byRel.get(r), 'utf8');

  // ── items ──────────────────────────────────────────────────────────────────────────────────
  function itemOf(r) {
    const parts = r.split('/');
    const [top, second] = parts;
    if (top === 'components') {
      if (parts.length === 2) {
        return r === 'components/index.ts' ? null : { name: parts[1].replace(COMPONENT_EXT, ''), type: 'component' };
      }
      if (['ui', 'form'].includes(second) && parts.length > 3) return { name: `${second}/${parts[2]}`, type: 'component' };
      if (['ui', 'form'].includes(second)) {
        // components/form/index.ts is a barrel (the installer syncs it); other files are items
        return parts[2] === 'index.ts' ? null : { name: `${second}/${parts[2].replace(/\.(ts|tsx|vue)$/, '')}`, type: 'component' };
      }
      return { name: second, type: 'component' };
    }
    if (top === 'lib' && parts.length > 2) return { name: `lib/${second}`, type: 'lib' };
    if (top === 'lib') return { name: r.replace(/\.ts$/, ''), type: 'lib' };
    if (top === hooks.dir) {
      return r === `${hooks.dir}/index.ts` ? null : { name: r.replace(/\.ts$/, ''), type: hooks.type };
    }
    // A folder (utils/format) is one item: its barrel ships with it.
    if (top === 'utils' && parts.length > 2) return { name: `utils/${second}`, type: 'util' };
    if (top === 'utils') return { name: r.replace(/\.ts$/, ''), type: 'util' };
    if (top === 'types') {
      return ambientFiles.has(r)
        ? { name: r.replace(/\.d\.ts$/, ''), type: 'ambient' }
        : { name: r.replace(/\.ts$/, ''), type: 'types' };
    }
    if (top === 'constants') return { name: r.replace(/\.ts$/, ''), type: 'constants' };
    if (top === 'css') return { name: r.replace(/\.css$/, ''), type: 'tokens' };
    return { name: r.replace(/\.(ts|tsx|vue)$/, ''), type: 'other' };
  }

  // A helper beside a hook belongs to it (useX + useXSomething).
  const hookFile = new RegExp(`^${hooks.dir}/[^/]+\\.ts$`);
  const hookNames = kitFiles
    .filter((f) => new RegExp(`^${hooks.dir}/use[^/]+\\.ts$`).test(f))
    .map((f) => f.slice(hooks.dir.length + 1).replace(/\.ts$/, ''));
  const ownerOf = (r) => {
    const base = r.slice(hooks.dir.length + 1).replace(/\.ts$/, '');
    const owner = hookNames
      .filter((n) => n !== base && base.toLowerCase().startsWith(n.toLowerCase()))
      .sort((a, b) => b.length - a.length)[0];
    return `${hooks.dir}/${owner ?? base}`;
  };

  const items = new Map();
  const fileItem = new Map();
  for (const r of kitFiles) {
    const meta = itemOf(r);
    if (!meta) continue;
    const name = hookFile.test(r) ? ownerOf(r) : meta.name;
    if (!items.has(name)) {
      items.set(name, {
        name,
        type: meta.type,
        files: [],
        dependencies: new Set(),
        registryDependencies: new Set(),
        appDependencies: new Set(),
        barrels: new Set(),
      });
    }
    items.get(name).files.push(r);
    fileItem.set(r, name);
  }

  // ── import resolution (through barrels) ────────────────────────────────────────────────────
  const tryFile = (base) => {
    for (const c of [base, `${base}.ts`, `${base}.tsx`, `${base}.vue`, `${base}.css`, `${base}/index.ts`, `${base}/index.tsx`]) if (byRel.has(c)) return c;
    return null;
  };
  const fromPath = (fromRel, spec) => {
    if (spec.startsWith('@/')) return tryFile(spec.slice(2));
    if (spec.startsWith('.')) {
      return tryFile(relative(sourceRoot, resolve(dirname(join(sourceRoot, fromRel)), spec)).split(sep).join('/'));
    }
    return null;
  };

  function importsOf(r) {
    const out = [];
    const text = read(r);
    const source = r.endsWith('.vue') ? (text.match(/<script[\s\S]*?<\/script>/g) ?? []).join('\n') : text;
    // Commented-out code (a line that starts with `//` or a block comment) is not an import.
    const code = source.replace(/^\s*\/\*[\s\S]*?\*\//gm, '').replace(/^\s*\/\/.*$/gm, '');
    for (const m of code.matchAll(IMPORT)) {
      // `import type` counts: it is erased at build time, but the project cannot type-check without it
      const spec = m[3] ?? m[4];
      const clause = m[2] ?? '';
      const names = [...clause.matchAll(/\{([^}]*)\}/g)].flatMap((b) =>
        b[1]
          .split(',')
          .map((n) => n.trim())
          .filter((n) => n && !n.startsWith('type '))
          .map((n) => n.split(/\s+as\s+/)[0].trim())
      );
      out.push({ spec, names });
    }
    // `export ... from` is a dependency too: the item cannot work without the file it re-exports.
    for (const m of code.matchAll(EXPORT_FROM)) {
      out.push({ spec: m[3], names: [] });
    }
    // A lazy `import('pkg')` is a dependency too (the emoji lists), but a lazy import of the
    // project's own files is left to the field registry.
    for (const m of code.matchAll(DYNAMIC_PACKAGE_IMPORT)) {
      out.push({ spec: m[1], names: [] });
    }
    return out;
  }

  const barrelCache = new Map();
  function barrel(r) {
    if (barrelCache.has(r)) return barrelCache.get(r);
    const list = [];
    for (const m of read(r).matchAll(EXPORT_FROM)) {
      if (m[1]) continue;
      const target = fromPath(r, m[3]);
      if (!target) continue;
      const exported =
        m[2] === '*'
          ? '*'
          : m[2]
              .slice(1, -1)
              .split(',')
              .map((n) => n.trim())
              .filter(Boolean)
              .map((n) => (n.split(/\s+as\s+/)[1] ?? n).trim());
      list.push({ target, exported });
    }
    barrelCache.set(r, list);
    return list;
  }

  const definesName = (r, name) => {
    const text = read(r);
    return (
      new RegExp(`export\\s+(?:declare\\s+)?(?:const|let|function|class|interface|type|enum)\\s+${name}\\b`).test(text) ||
      new RegExp(`export\\s*(?:type\\s*)?\\{[^}]*\\b${name}\\b[^}]*\\}`).test(text)
    );
  };

  // Follows `name` through barrel files to the file that defines it. Null when no branch of the
  // barrel exports it (an `export *` branch that does not have the name is not a dependency).
  function resolveName(target, name, seen = new Set()) {
    if (!target.endsWith('index.ts')) return [target];
    if (seen.has(target)) return null;
    seen.add(target);
    const entries = barrel(target);
    if (!entries.length) return [target];
    const found = new Set();
    for (const e of entries) {
      if (e.exported !== '*' && !e.exported.includes(name)) continue;
      if (e.exported === '*' && !e.target.endsWith('index.ts') && !definesName(e.target, name)) continue;
      resolveName(e.target, name, seen)?.forEach((x) => found.add(x));
    }
    return found.size ? [...found] : null;
  }
  function resolveNames(target, names) {
    if (!target.endsWith('index.ts') || !names.length) return [target];
    const found = new Set();
    for (const n of names) (resolveName(target, n) ?? [target]).forEach((x) => found.add(x));
    return [...found];
  }

  const pkgOf = (spec) => (spec.startsWith('@') ? spec.split('/').slice(0, 2).join('/') : spec.split('/')[0]);

  for (const r of kitFiles) {
    const own = fileItem.get(r);
    if (!own) continue;
    const item = items.get(own);
    for (const { spec, names } of importsOf(r)) {
      if (!spec.startsWith('.') && !spec.startsWith('@/')) {
        item.dependencies.add(pkgOf(spec));
        continue;
      }
      const target = fromPath(r, spec);
      if (!target) continue;
      // A barrel that is not an item itself: the installer adds the matching export lines to it.
      if (target.endsWith('index.ts') && !fileItem.has(target) && !isApp(target)) item.barrels.add(target);
      for (const t of resolveNames(target, names)) {
        if (isApp(t)) {
          item.appDependencies.add(t);
          continue;
        }
        const dep = fileItem.get(t);
        if (dep && dep !== own) item.registryDependencies.add(dep);
      }
    }
  }

  // A folder barrel that is not an item (components/index.ts, hooks/index.ts) comes with every
  // item it re-exports, even when no item imports it: projects import from `@/composables`.
  for (const r of kitFiles.filter((f) => /^[^/]+\/index\.ts$/.test(f) && !fileItem.has(f))) {
    for (const m of read(r).matchAll(/export\s+(?:type\s+)?(?:\*|\{[^}]*\})\s+from\s+['"](\.[^'"]*)['"]/g)) {
      const owner = fileItem.get(fromPath(r, m[1]) ?? '');
      if (owner) items.get(owner).barrels.add(r);
    }
  }

  const out = [...items.values()]
    .sort((a, b) => a.name.localeCompare(b.name))
    .map((i) => ({
      name: i.name,
      type: i.type,
      ...(descriptions[i.name] ? { description: descriptions[i.name] } : {}),
      files: i.files.sort(),
      dependencies: [...i.dependencies].sort(),
      registryDependencies: [...i.registryDependencies].sort(),
      barrels: [...i.barrels].sort(),
      ...(i.type === 'ambient' ? { ambient: true } : {}),
      ...(appBound[i.name] ? { appBound: true, appBoundReason: appBound[i.name].why } : {}),
      appDependencies: [...i.appDependencies].sort(),
    }));

  const unexpected = (i) => i.appDependencies.filter((d) => !(appBound[i.name]?.allow ?? []).includes(d));
  const coupled = out.filter((i) => unexpected(i).length).map((i) => ({ name: i.name, imports: unexpected(i) }));

  // The version each package had when the kit was last tested: the one the source project has
  // installed, else its declared range. A bare `pnpm add` would take the latest release, and a
  // caret range floats to it too (reka-ui 2.11 breaks a component the starter has with 2.9.8).
  const packageFile = join(sourceRoot, '..', 'package.json');
  const declared = existsSync(packageFile)
    ? (() => {
        const pkg = JSON.parse(readFileSync(packageFile, 'utf8'));
        return { ...pkg.dependencies, ...pkg.devDependencies };
      })()
    : {};
  const used = [...new Set([...out.flatMap((i) => i.dependencies), ...tooling])].sort();
  const installedVersion = (name) => {
    const file = join(sourceRoot, '..', 'node_modules', name, 'package.json');
    return existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')).version : null;
  };
  const packages = Object.fromEntries(
    used.filter((name) => declared[name]).map((name) => [name, installedVersion(name) ?? declared[name]])
  );

  return {
    registry: { version: 1, packages, tooling: [...tooling], registries: [...registries], ...(core ? { core: { package: core.package, ...(core.version ? { version: core.version } : {}), items: [...core.items].sort(), ...(core.meta ? { meta: core.meta } : {}) } } : {}), items: out },
    coupled,
    kitFileCount: kitFiles.length,
  };
}
