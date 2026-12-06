// The framework-free items can ship as one npm package instead of copies. This file knows which
// items those are, rewrites imports of them in installed copies, and builds the package.
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, posix } from 'node:path';

// A core item must not need these: they tie code to a framework or a UI library.
const FRAMEWORK = /^(vue|vue-.*|@vue\/.*|@vueuse\/.*|@tanstack\/vue-.*|reka-ui|pinia|vee-validate|@vee-validate\/.*|react|react-.*|next)$/;

/** Problems that stop the core package from being built from the registry's items. */
export function checkCore(items, core) {
  if (!core) return [];
  const byName = new Map(items.map((i) => [i.name, i]));
  const inCore = new Set(core.items);
  const problems = [];
  for (const name of core.items) {
    const item = byName.get(name);
    if (!item) {
      problems.push(`${name} is listed in core but is not an item`);
      continue;
    }
    for (const dep of item.registryDependencies.filter((d) => !inCore.has(d))) problems.push(`${name} needs ${dep}, which is not in core`);
    for (const dep of item.appDependencies) problems.push(`${name} imports app code (${dep})`);
    for (const dep of item.dependencies.filter((d) => FRAMEWORK.test(d))) problems.push(`${name} imports ${dep}, a framework package`);
    if (item.files.some((f) => /\.(vue|tsx)$/.test(f))) problems.push(`${name} has a component file (.vue or .tsx)`);
  }
  return problems;
}

/**
 * The text without formatting: the starters have their own Prettier versions, the code is what must
 * match. A union that breaks over lines starts with `|`, one that fits on a line does not.
 */
const squash = (text) => text.replace(/\s+/g, '').replace(/=\|/g, '=');

/**
 * Core is one package for every framework, built from one starter, so the other starters must
 * carry the same files for those items. `sources` is `[{ framework, registry, sourceRoot }]`; the
 * first is the one the package is built from. Returns the differences.
 */
export function checkCoreParity(sources) {
  const [base, ...others] = sources;
  if (!base?.registry.core) return [];
  const problems = [];
  for (const other of others) {
    for (const name of base.registry.core.items) {
      const a = base.registry.items.find((i) => i.name === name);
      const b = other.registry.items.find((i) => i.name === name);
      if (!a || !b) {
        problems.push(`core: ${name} is not an item of the ${other.framework} kit`);
        continue;
      }
      const same = a.files.length === b.files.length && a.files.every((f, i) => f === b.files[i]);
      if (!same) {
        problems.push(`core: ${name} has other files in ${other.framework} (${a.files.join(', ')} vs ${b.files.join(', ')})`);
        continue;
      }
      for (const file of a.files) {
        const mine = readFileSync(join(base.sourceRoot, file), 'utf8');
        const theirs = readFileSync(join(other.sourceRoot, file), 'utf8');
        if (squash(mine) !== squash(theirs)) problems.push(`core: ${file} differs between ${base.framework} and ${other.framework}`);
      }
    }
  }
  return problems;
}

/**
 * Points imports of core items (`@/lib/table`, or `./toast` from a neighbour) at the package
 * (`@masarat-tech/kit-core/lib/table`). `file` is the importing file, relative to src/.
 */
export function rewriteToPackage(text, core, file = '') {
  const names = new Set(core.items);
  const isCore = (path) => {
    const parts = path.split('/');
    return parts.some((_, i) => names.has(parts.slice(0, i + 1).join('/')));
  };
  return text.replace(/(from\s+|import\s*\(\s*|import\s+)(['"])((?:@\/|\.\.?\/)[^'"]*)\2/g, (whole, lead, quote, spec) => {
    const path = spec.startsWith('@/') ? spec.slice(2) : posix.normalize(posix.join(posix.dirname(file), spec));
    if (path.startsWith('..') || !isCore(path)) return whole;
    return `${lead}${quote}${core.package}/${path}${quote}`;
  });
}

const relativeSpecifier = (fromFile, target) => {
  const rel = posix.relative(posix.dirname(fromFile), target);
  return rel.startsWith('.') ? rel : `./${rel}`;
};

/** Writes the package sources, package.json and tsconfig.json to `outDir` (build it with tsc). */
export function writeCorePackage({ registry, sourceRoot, outDir, version = '0.1.0' }) {
  const { core } = registry;
  if (!core) throw new Error('The registry has no core. Add `core` to kit.config.mjs and run "kit build".');
  const items = core.items.map((name) => registry.items.find((i) => i.name === name));
  const problems = checkCore(registry.items, core);
  if (problems.length) throw new Error(`Core cannot be built:\n  ${problems.join('\n  ')}`);

  rmSync(join(outDir, 'src'), { recursive: true, force: true });
  const files = items.flatMap((item) => item.files);
  const known = new Set(files);
  for (const file of files) {
    const text = readFileSync(join(sourceRoot, file), 'utf8').replace(/\r\n/g, '\n');
    // `@/x` becomes a relative path with the extension Node needs to load the built file.
    const body = text.replace(/(from\s+|import\s*\(\s*|import\s+)(['"])((?:@\/|\.\.?\/)[^'"]*)\2/g, (whole, lead, quote, spec) => {
      const path = spec.startsWith('@/') ? spec.slice(2) : posix.normalize(posix.join(posix.dirname(file), spec));
      const target = [path, `${path}.ts`, `${path}/index.ts`].find((candidate) => known.has(candidate));
      if (!target) throw new Error(`${file} imports ${spec}, which is not in core`);
      return `${lead}${quote}${relativeSpecifier(file, target.replace(/\.ts$/, '.js'))}${quote}`;
    });
    const to = join(outDir, 'src', file);
    mkdirSync(dirname(to), { recursive: true });
    writeFileSync(to, body);
  }

  const exportsMap = {};
  for (const item of items) {
    const single = item.files.length === 1 && !item.files[0].endsWith('/index.ts');
    const base = single ? `./dist/${item.files[0].replace(/\.ts$/, '')}` : `./dist/${item.name}/index`;
    exportsMap[`./${item.name}`] = { types: `${base}.d.ts`, import: `${base}.js` };
    if (!single) exportsMap[`./${item.name}/*`] = { types: `./dist/${item.name}/*.d.ts`, import: `./dist/${item.name}/*.js` };
  }
  const npm = [...new Set(items.flatMap((i) => i.dependencies))].sort();
  const pkg = {
    name: core.package,
    version,
    description: 'Framework-free logic of the starter kit: table, upload, formatting, yup helpers, error reading.',
    type: 'module',
    sideEffects: false,
    exports: exportsMap,
    files: ['dist', 'README.md', 'LICENSE'],
    scripts: { build: 'tsc -p tsconfig.json', prepack: 'pnpm build' },
    publishConfig: { access: 'public' },
    ...(core.meta
      ? {
          author: core.meta.author,
          license: core.meta.license,
          ...(core.meta.homepage ? { homepage: core.meta.homepage } : {}),
          ...(core.meta.bugs ? { bugs: { url: core.meta.bugs } } : {}),
          ...(core.meta.repository ? { repository: { type: 'git', url: `git+${core.meta.repository}`, directory: 'core' } } : {}),
        }
      : { license: 'UNLICENSED' }),
    engines: { node: '>=20' },
    peerDependencies: Object.fromEntries(npm.map((name) => [name, `^${(registry.packages?.[name] ?? '0.0.0').replace(/^[\^~]/, '')}`])),
    devDependencies: { typescript: '^6.0.3', ...Object.fromEntries(npm.map((name) => [name, registry.packages?.[name] ?? 'latest'])) },
  };
  writeFileSync(join(outDir, 'package.json'), JSON.stringify(pkg, null, 2) + '\n');
  const tsconfig = {
    compilerOptions: {
      target: 'ES2022',
      module: 'ESNext',
      moduleResolution: 'Bundler',
      lib: ['ES2022', 'DOM', 'DOM.Iterable'],
      strict: true,
      declaration: true,
      outDir: 'dist',
      rootDir: 'src',
      skipLibCheck: true,
      isolatedModules: true,
      types: [],
    },
    include: ['src'],
  };
  writeFileSync(join(outDir, 'tsconfig.json'), JSON.stringify(tsconfig, null, 2) + '\n');
  return { items: items.map((i) => i.name), files: files.length, packages: npm };
}

export const packageFor = (registry) => registry.core?.package ?? null;
export const targetUses = (targetRoot, core) => {
  const file = join(targetRoot, 'package.json');
  if (!core || !existsSync(file)) return false;
  const pkg = JSON.parse(readFileSync(file, 'utf8'));
  return Boolean({ ...pkg.dependencies, ...pkg.devDependencies }[core.package]);
};
