// The commands a project runs: init, add, update, list, info. `--to` is the project (default: the
// current folder); files go under its `src/` unless `--src-dir` says otherwise.
import { existsSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { initProject } from '../init.mjs';
import { initLint } from '../lint.mjs';
import { KitError, applyInstall, isDirectory, planInstall, resolveClosure } from '../install.mjs';
import { findObsolete } from '../lock.mjs';
import { applyUpdate, planUpdate } from '../update.mjs';

const projectOf = (flags) => {
  const targetRoot = resolve(flags.to ?? process.cwd());
  if (!isDirectory(targetRoot)) throw new KitError(`Project not found: ${targetRoot}`);
  return { targetRoot, srcDir: flags['src-dir'] ?? 'src' };
};

/** The npm lines, version warnings and backend notes `add` and `update` both print. */
function printNeeds(plan) {
  const pinned = (names) => names.map((name) => (plan.npm.versions[name] ? `${name}@${plan.npm.versions[name]}` : name)).join(' ');
  if (plan.npm.missing.length) {
    console.log(`\nInstall the packages they need${plan.npm.packageJson ? '' : ' (no package.json found)'}:\n  pnpm add ${pinned(plan.npm.missing)}`);
  }
  for (const { name, yours, starter } of plan.npm.mismatched) {
    console.log(`\n${name} is ${yours} here; the kit was tested with ${starter}. Another major can break the components.`);
  }
  if (plan.tooling.length) console.log(`\nAnd the build tooling for styles and icons:\n  pnpm add -D ${pinned(plan.tooling)}`);
  for (const item of plan.appBound) console.log(`\nEdit for your backend: ${item.name} (${item.why})`);
}

function printSynced(result, srcDir) {
  for (const { file, added, created, unmergeable } of result.registriesSynced) {
    if (unmergeable) console.log(`\n${srcDir}/${file} has no object to merge into; add these by hand: ${added.join(', ')}`);
    else console.log(`\n${created ? 'Created' : 'Updated'} ${srcDir}/${file}: ${added.join(', ')}`);
  }
  for (const { barrel, lines } of result.barrelsAdded) {
    console.log(`\n${result.dryRun ? 'Would add' : 'Added'} ${lines.length} export(s) to ${srcDir}/${barrel}`);
  }
}

export const projectCommands = {
  init: {
    usage: 'kit init [--to <project>] [--src-dir src] [--no-lint] [--hooks]',
    summary: 'Prepare a Vite + Vue project: @ alias, Tailwind, tsconfig paths, the kit stylesheet, ESLint and Prettier.',
    run({ flags }, { registry, templateRoot }) {
      const { targetRoot, srcDir } = projectOf(flags);
      if (!existsSync(join(targetRoot, 'package.json'))) throw new KitError(`${targetRoot} has no package.json. Run it in your project, or pass --to.`);
      const steps = initProject({ targetRoot, srcDir });
      const lint = flags['no-lint'] || !registry.lint ? null : initLint({ targetRoot, lint: registry.lint, templateRoot, hooks: Boolean(flags.hooks) });
      for (const step of [...steps, ...(lint?.steps ?? [])]) {
        const mark = { patched: '~', added: '+', done: '=', manual: '!' }[step.status];
        console.log(`${mark} ${step.file}: ${step.note}`);
        if (step.snippet) console.log(step.snippet.split('\n').map((line) => `    ${line}`).join('\n'));
      }
      console.log('\n+ added, ~ changed, = already set up, ! yours is kept or do it by hand.');
      if (lint?.missing.length) console.log(`\nInstall the lint and format tools:\n  pnpm add -D ${lint.missing.join(' ')}`);
      if (flags.hooks) console.log('\nThe pre-commit hook is installed by "pnpm install" (husky\'s prepare script) in a git repository.');
      console.log('\nNext: kit add <item...>   (see kit list)');
    },
  },

  add: {
    usage: 'kit add <item...> [--to <project>] [--dry-run] [--overwrite]',
    summary: 'Copy items and everything they need into the project. Files you changed are kept.',
    run({ positional, flags }, { registry, sourceRoot }) {
      if (!positional.length) throw new KitError('Name at least one item: kit add form/input-text data-table   (see kit list)');
      const { targetRoot, srcDir } = projectOf(flags);
      const plan = planInstall({ registry, names: positional, sourceRoot, targetRoot, srcDir });
      const result = applyInstall(plan, { sourceRoot, targetRoot, srcDir, overwrite: Boolean(flags.overwrite), dryRun: Boolean(flags['dry-run']) });

      const extra = plan.items.filter((item) => !positional.includes(item.name)).map((item) => item.name);
      console.log(`${positional.join(', ')}${extra.length ? `, and what they need: ${extra.join(', ')}` : ''}\n`);
      if (plan.viaPackage.length) console.log(`From ${plan.core.package}, not copied: ${plan.viaPackage.join(', ')}\n`);
      const identical = plan.files.filter((f) => f.status === 'identical').length;
      console.log(`${result.dryRun ? 'Would write' : 'Wrote'} ${result.written.length} file(s)${identical ? `; ${identical} already up to date` : ''}.`);
      for (const entry of result.written) console.log(`  ${entry.status === 'new' ? '+' : '~'} ${srcDir}/${entry.file}`);
      if (result.skipped.length) {
        console.log(`\nKept ${result.skipped.length} file(s) that differ from the kit (--overwrite replaces them, kit update replaces only unedited ones):`);
        for (const entry of result.skipped) console.log(`  ! ${srcDir}/${entry.file}`);
      }
      printSynced(result, srcDir);
      printNeeds(plan);
      const obsolete = findObsolete({ targetRoot, srcDir, registry });
      if (obsolete.removable.length || obsolete.modified.length) {
        console.log(`\nThe kit no longer ships ${obsolete.removable.length + obsolete.modified.length} file(s) you have. kit update removes the unedited ones.`);
      }
    },
  },

  update: {
    usage: 'kit update [--to <project>] [--dry-run]',
    summary: 'Bring installed items to this kit version: replace unedited files, keep yours, remove dropped ones.',
    run({ flags }, { registry, sourceRoot }) {
      const { targetRoot, srcDir } = projectOf(flags);
      const dryRun = Boolean(flags['dry-run']);
      const update = planUpdate({ registry, sourceRoot, targetRoot, srcDir });
      const { result, obsolete } = applyUpdate(update, { registry, sourceRoot, targetRoot, srcDir, dryRun });
      const would = (verb, done) => (dryRun ? `Would ${verb}` : done);

      console.log(`${update.names.length} installed item(s).`);
      if (update.outdated.length) console.log(`\n${would('update', 'Updated')} ${update.outdated.length} file(s):`);
      for (const entry of update.outdated) console.log(`  ~ ${srcDir}/${entry.file}`);
      if (update.added.length) console.log(`\n${would('add', 'Added')} ${update.added.length} new file(s):`);
      for (const entry of update.added) console.log(`  + ${srcDir}/${entry.file}`);
      if (obsolete.removable.length) console.log(`\n${would('remove', 'Removed')} ${obsolete.removable.length} file(s) the kit no longer ships:`);
      for (const file of obsolete.removable) console.log(`  - ${srcDir}/${file}`);
      const kept = [...update.edited.map((entry) => entry.file), ...obsolete.modified];
      if (kept.length) {
        console.log(`\nKept ${kept.length} file(s) you edited. Compare them with the kit (kit add <item> --dry-run --overwrite) and merge by hand:`);
        for (const file of kept) console.log(`  ! ${srcDir}/${file}${obsolete.modified.includes(file) ? ' (no longer shipped)' : ''}`);
      }
      if (!update.outdated.length && !update.added.length && !obsolete.removable.length && !kept.length) console.log('Everything is up to date.');
      if (result) printSynced(result, srcDir);
      if (update.plan) printNeeds(update.plan);
    },
  },

  list: {
    usage: 'kit list [--type component|composable|lib|util|tokens|types]',
    summary: 'Every item you can add, with what it is for.',
    run({ flags }, { registry }) {
      const types = [...new Set(registry.items.map((i) => i.type))].sort();
      if (flags.type && !types.includes(flags.type)) throw new KitError(`No items of type "${flags.type}". Types: ${types.join(', ')}`);
      for (const type of flags.type ? [flags.type] : types) {
        const items = registry.items.filter((i) => i.type === type);
        const width = Math.max(...items.map((i) => i.name.length + (i.appBound ? 2 : 0)));
        console.log(`${type} (${items.length})`);
        for (const item of items) console.log(`  ${(item.name + (item.appBound ? ' *' : '')).padEnd(width)}  ${item.description ?? ''}`);
        console.log('');
      }
      console.log('* = edit it for your own backend. Details: kit info <item>');
    },
  },

  info: {
    usage: 'kit info <item>',
    summary: 'One item: its files, the packages and other items it needs.',
    run({ positional }, { registry }) {
      const [name] = positional;
      if (!name) throw new KitError('Name an item: kit info form/input-text   (see kit list)');
      const closure = resolveClosure(registry, [name]);
      const item = closure.at(-1);
      const others = closure.slice(0, -1).map((i) => i.name);
      console.log(`${item.name} (${item.type})${item.description ? `\n  ${item.description}` : ''}`);
      if (item.appBound) console.log(`\nEdit for your backend: ${item.appBoundReason}`);
      console.log(`\nFiles:\n${item.files.map((file) => `  ${file}`).join('\n')}`);
      if (item.dependencies.length) console.log(`\nPackages: ${item.dependencies.join(', ')}`);
      if (registry.core?.items.includes(item.name)) console.log(`\nAlso in ${registry.core.package}: a project that depends on it gets this item from there.`);
      console.log(others.length ? `\nAdding it also adds ${others.length} item(s): ${others.join(', ')}` : '\nIt needs no other item.');
    },
  },
};
