#!/usr/bin/env node
// kit: install shared pieces of the starter into another project.
//   kit list [--type component|composable|lib|util|...]
//   kit info <item>
//   kit init --to <project> [--src-dir src]     set up the @ alias, Tailwind plugin, tsconfig paths and css import
//   kit add <item...> --to <project> [--source <dir>] [--src-dir src] [--dry-run] [--overwrite]
//   kit prune --to <project> [--dry-run]       remove files the kit stopped shipping (unmodified ones only)
//   kit core --out <dir>    write the sources of the framework-free npm package (then pnpm install && pnpm build there)
//   kit bundle              copy the files `add` reads into files/ (a published package carries them)
//   kit review              write KIT-REVIEW.md: every file the kit provides, for a manual review
//   kit build [--check]     regenerate registry.json from the source (--check: fail on unexpected app imports)
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildRegistry } from '../lib/buildRegistry.mjs';
import { initProject } from '../lib/init.mjs';
import { LOCK_FILE, findObsolete, pruneObsolete } from '../lib/lock.mjs';
import { buildReview } from '../lib/review.mjs';
import { BUNDLE_DIR, writeBundle } from '../lib/bundle.mjs';
import { checkCore, writeCorePackage } from '../lib/core.mjs';
import { KitError, applyInstall, isDirectory, planInstall, resolveClosure } from '../lib/install.mjs';

const home = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const registryFile = join(home, 'registry.json');

function parse(argv) {
  const positional = [];
  const flags = {};
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (!arg.startsWith('--')) {
      positional.push(arg);
      continue;
    }
    const key = arg.slice(2);
    const next = argv[i + 1];
    if (['to', 'source', 'src-dir', 'type', 'out'].includes(key)) {
      if (!next || next.startsWith('--')) throw new KitError(`--${key} needs a value.`);
      flags[key] = next;
      i++;
    } else {
      flags[key] = true;
    }
  }
  return { positional, flags };
}

const loadConfig = async () => (await import('../kit.config.mjs')).default;
const loadRegistry = () => {
  if (!existsSync(registryFile)) throw new KitError('registry.json not found. Run "kit build" first.');
  return JSON.parse(readFileSync(registryFile, 'utf8'));
};
const bundleDir = join(home, BUNDLE_DIR);

/**
 * Where the files come from: `--source`, else the starter next to the kit (development), else the
 * `files/` folder a published package carries. Commands that read the starter itself pass
 * `bundleOk: false`, because the bundle is not a project.
 */
const sourceRootOf = async (flags, { bundleOk = false } = {}) => {
  if (flags.source) return resolve(flags.source);
  const starter = resolve(home, (await loadConfig()).source);
  if (existsSync(starter)) return starter;
  if (bundleOk && existsSync(bundleDir)) return bundleDir;
  throw new KitError(bundleOk ? `No source found: neither the starter (${starter}) nor ${bundleDir}. Pass --source <dir>.` : `This command needs the starter's source (${starter}). Pass --source <dir>.`);
};

const commands = {
  async list({ flags }) {
    const registry = loadRegistry();
    const types = [...new Set(registry.items.map((i) => i.type))].sort();
    for (const type of flags.type ? [flags.type] : types) {
      const names = registry.items.filter((i) => i.type === type).map((i) => i.name + (i.appBound ? ' *' : ''));
      console.log(`${type} (${names.length})\n  ${names.join('\n  ')}\n`);
    }
    console.log('* = starter binding: edit it for your own backend');
  },

  async info({ positional }) {
    const [name] = positional;
    if (!name) throw new KitError('Usage: kit info <item>');
    const registry = loadRegistry();
    const [, ...rest] = resolveClosure(registry, [name]).reverse();
    const item = registry.items.find((i) => i.name === name);
    console.log(JSON.stringify(item, null, 2));
    console.log(`\nInstalling it also installs ${rest.length} other item(s).`);
  },

  async add({ positional, flags }) {
    if (!positional.length) throw new KitError('Usage: kit add <item...> --to <project>');
    if (!flags.to) throw new KitError('--to <project> is required.');
    const targetRoot = resolve(flags.to);
    if (!isDirectory(targetRoot)) throw new KitError(`Target project not found: ${targetRoot}`);
    const sourceRoot = await sourceRootOf(flags, { bundleOk: true });
    const srcDir = flags['src-dir'] ?? 'src';

    const plan = planInstall({ registry: loadRegistry(), names: positional, sourceRoot, targetRoot, srcDir });
    const result = applyInstall(plan, { sourceRoot, targetRoot, srcDir, overwrite: Boolean(flags.overwrite), dryRun: Boolean(flags['dry-run']) });

    const verb = result.dryRun ? 'Would write' : 'Wrote';
    console.log(`${plan.requested.join(', ')} -> ${plan.items.length} item(s): ${plan.items.map((i) => i.name).join(', ')}\n`);
    if (plan.viaPackage.length) {
      console.log(`Not copied, they come from ${plan.core.package}: ${plan.viaPackage.join(', ')}\n`);
    }
    console.log(`${verb} ${result.written.length} file(s); ${plan.files.filter((f) => f.status === 'identical').length} already identical.`);
    for (const entry of result.written) console.log(`  ${entry.status === 'new' ? '+' : '~'} ${srcDir}/${entry.file}`);
    if (result.skipped.length) {
      console.log(`\nSkipped ${result.skipped.length} file(s) that differ from the source (yours is kept; use --overwrite to replace):`);
      for (const entry of result.skipped) console.log(`  ! ${srcDir}/${entry.file}`);
    }
    for (const { file, added, created, unmergeable } of result.registriesSynced) {
      if (unmergeable) console.log(`\n${srcDir}/${file} has no object to merge into; add the missing entries by hand.`);
      else console.log(`\n${created ? 'Created' : 'Updated'} ${srcDir}/${file}: ${added.join(', ')}`);
    }
    for (const { barrel, lines } of result.barrelsAdded) {
      console.log(`\n${verb.replace('write', 'add')} ${lines.length} export(s) to ${srcDir}/${barrel}`);
    }
    const pinned = (names) => names.map((name) => (plan.npm.versions[name] ? `${name}@${plan.npm.versions[name]}` : name)).join(' ');
    if (plan.npm.missing.length) {
      console.log(
        `\nInstall these packages${plan.npm.packageJson ? '' : ' (no package.json found in the target)'}:\n  pnpm add ${pinned(plan.npm.missing)}`
      );
    }
    for (const { name, yours, starter } of plan.npm.mismatched) {
      console.log(`\nVersion differs from the tested one: ${name} is ${yours} here, ${starter} was tested (a different major can break the components).`);
    }
    if (plan.tooling.length) console.log(`\nBuild tooling (styles and icons):\n  pnpm add -D ${pinned(plan.tooling)}`);
    const obsolete = findObsolete({ targetRoot, srcDir, registry: loadRegistry() });
    if (obsolete.removable.length || obsolete.modified.length) {
      console.log(`\nThe kit no longer ships ${obsolete.removable.length + obsolete.modified.length} file(s) you installed earlier. Review them, then run: kit prune --to ${flags.to}`);
      for (const file of obsolete.removable) console.log(`  - ${srcDir}/${file}`);
      for (const file of obsolete.modified) console.log(`  ! ${srcDir}/${file} (you changed it: prune keeps it)`);
    }
    for (const item of plan.appBound) console.log(`\nEdit for your backend: ${item.name} (${item.why})`);
    console.log('\nThe project needs the "@/" alias pointing at src/ and the starter\'s Tailwind tokens (css/).');
  },

  async prune({ flags }) {
    if (!flags.to) throw new KitError('prune needs --to <project>');
    const targetRoot = resolve(flags.to);
    if (!existsSync(join(targetRoot, LOCK_FILE))) {
      throw new KitError(`${LOCK_FILE} not found in ${targetRoot}. Run "kit add" once to create it; files installed before the lock are not tracked.`);
    }
    const srcDir = flags['src-dir'] ?? 'src';
    const dryRun = Boolean(flags['dry-run']);
    const found = pruneObsolete({ targetRoot, srcDir, registry: loadRegistry(), dryRun });

    const verb = dryRun ? 'Would remove' : 'Removed';
    for (const file of found.removable) console.log(`- ${srcDir}/${file}`);
    for (const file of found.modified) console.log(`! ${srcDir}/${file} (you changed it: kept)`);
    console.log(`${verb} ${found.removable.length} file(s); kept ${found.modified.length} you changed; ${found.gone.length} already gone; ${found.tracked} tracked.`);
    if (found.modified.length) console.log('Delete the kept files by hand when you no longer need them, or keep them as your own code.');
  },

  async init({ flags }) {
    if (!flags.to) throw new KitError('init needs --to <project>');
    const targetRoot = resolve(flags.to);
    if (!existsSync(join(targetRoot, 'package.json'))) throw new KitError(`${targetRoot} has no package.json`);
    for (const step of initProject({ targetRoot, srcDir: flags['src-dir'] ?? 'src' })) {
      const mark = { patched: '~', done: '=', manual: '!' }[step.status];
      console.log(`${mark} ${step.file}: ${step.note}`);
      if (step.snippet) console.log(step.snippet.split('\n').map((line) => `    ${line}`).join('\n'));
    }
    console.log('\n(~ patched, = already done, ! add by hand.) Install the packages `kit add` prints; pnpm 11 may also need `pnpm approve-builds` once.');
  },

  async review({ flags }) {
    const sourceRoot = await sourceRootOf(flags);
    const file = join(home, 'KIT-REVIEW.md');
    writeFileSync(file, buildReview({ registry: loadRegistry(), sourceRoot }) + '\n');
    console.log(`wrote ${file}`);
  },

  async build({ flags }) {
    const config = await loadConfig();
    const sourceRoot = await sourceRootOf(flags);
    const { registry, coupled, kitFileCount } = buildRegistry({ sourceRoot, app: config.app, appBound: config.appBound, ambient: config.ambient, tooling: config.tooling, registries: config.registries, core: config.core });
    writeFileSync(registryFile, JSON.stringify(registry, null, 2) + '\n');

    const types = registry.items.reduce((acc, i) => ({ ...acc, [i.type]: (acc[i.type] ?? 0) + 1 }), {});
    console.log(`${registry.items.length} items from ${kitFileCount} files`, types);
    console.log(`app-bound: ${registry.items.filter((i) => i.appBound).length}; unexpected app imports: ${coupled.length}`);
    for (const c of coupled) console.log(`  ${c.name} -> ${c.imports.join(', ')}`);
    const coreProblems = checkCore(registry.items, registry.core);
    if (registry.core) console.log(`core (${registry.core.package}): ${registry.core.items.length} items; problems: ${coreProblems.length}`);
    for (const problem of coreProblems) console.log(`  ${problem}`);
    if (flags.check && (coupled.length || coreProblems.length)) process.exitCode = 1;
  },

  // kit bundle: copies every file `add` can read into files/ (run by `npm pack` through prepack).
  async bundle({ flags }) {
    const sourceRoot = await sourceRootOf(flags);
    try {
      const count = writeBundle({ registry: loadRegistry(), sourceRoot, outDir: bundleDir });
      console.log(`bundled ${count} file(s) into ${bundleDir}`);
    } catch (error) {
      throw new KitError(error.message);
    }
  },

  // kit core --out <dir>: writes the sources of the core package (build them with its own tsc).
  async core({ flags }) {
    if (!flags.out) throw new KitError('core needs --out <dir>');
    const sourceRoot = await sourceRootOf(flags);
    try {
      const result = writeCorePackage({ registry: loadRegistry(), sourceRoot, outDir: resolve(flags.out) });
      console.log(`wrote ${result.files} file(s) of ${result.items.length} item(s) to ${resolve(flags.out)}`);
      console.log(`peer packages: ${result.packages.join(', ')}\nNext: cd ${flags.out} && pnpm install && pnpm build`);
    } catch (error) {
      throw new KitError(error.message);
    }
  },
};

const [command, ...rest] = process.argv.slice(2);
if (!command || !commands[command]) {
  console.log('Usage: kit <list|info|add|prune|init|core|bundle|review|build> ...  (see the header of bin/kit.mjs)');
  process.exitCode = command ? 1 : 0;
} else {
  try {
    await commands[command](parse(rest));
  } catch (error) {
    if (!(error instanceof KitError)) throw error;
    console.error(`kit: ${error.message}`);
    process.exitCode = 1;
  }
}
