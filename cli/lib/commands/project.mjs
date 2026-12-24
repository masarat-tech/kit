// The commands a project runs: init, add, update, list, info. `--to` is the project (default: the
// current folder); files go under its `src/` unless `--src-dir` says otherwise.
import { existsSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { initProject } from '../init.mjs';
import { resolveLayout } from '../layouts.mjs';
import { AGENTS } from '../agents.mjs';
import { initLint } from '../lint.mjs';
import { syncAgents, syncLint } from '../projectFiles.mjs';
import { KitError, applyInstall, isDirectory, planInstall, resolveClosure } from '../install.mjs';
import { LOCK_FILE, findObsolete, hashText, readLock, writeLock } from '../lock.mjs';
import { applyUpdate, installedItems, planUpdate } from '../update.mjs';
import { applyRemove, planRemove } from '../remove.mjs';
import { unifiedDiff } from '../diff.mjs';
import { createKitTools, serve } from '../mcp.mjs';
import { defaultRun, detectPackageManager, installCommand, installPackages, removeCommand, runScript } from '../packageManager.mjs';

const projectOf = (flags) => {
  const targetRoot = resolve(flags.to ?? process.cwd());
  if (!isDirectory(targetRoot)) throw new KitError(`Project not found: ${targetRoot}`);
  return { targetRoot, srcDir: flags['src-dir'] ?? 'src' };
};

/**
 * Installs the packages with the project's package manager, at the versions the kit was tested
 * with. With --no-install or --dry-run (or no package.json), prints the commands instead.
 */
function provide({ targetRoot, deps = [], devDeps = [], allowBuilds = [], flags, what }) {
  if (!deps.length && !devDeps.length) return;
  const manager = detectPackageManager(targetRoot);
  const commands = [...(deps.length ? [installCommand(manager, deps)] : []), ...(devDeps.length ? [installCommand(manager, devDeps, { dev: true })] : [])];
  if (flags['no-install'] || flags['dry-run'] || !existsSync(join(targetRoot, 'package.json'))) {
    console.log(`\n${flags['dry-run'] ? 'Would install' : 'Install'} ${what}:\n${commands.map((c) => `  ${c.join(' ')}`).join('\n')}`);
    if (manager === 'pnpm' && allowBuilds.length) {
      console.log(`With pnpm 11, first approve their install scripts in pnpm-workspace.yaml:\n  allowBuilds:\n${allowBuilds.map((name) => `    ${name}: true`).join('\n')}`);
    }
    return;
  }
  console.log(`\nInstalling ${what} with ${manager}:\n${commands.map((c) => `  ${c.join(' ')}`).join('\n')}`);
  const { failed } = installPackages({ targetRoot, deps, devDeps, allowBuilds, manager });
  if (failed) throw new KitError(`"${failed.join(' ')}" failed (see above). The files are in place: fix the error and run that command again.`);
}

/**
 * husky installs the pre-commit hook from the `prepare` script, which pnpm 11 does not run on
 * install: run it once now, in a git repository.
 */
function setUpHooks({ targetRoot, flags }) {
  const command = runScript(detectPackageManager(targetRoot), 'prepare');
  if (!existsSync(join(targetRoot, '.git'))) {
    console.log(`\nThe pre-commit hook needs a git repository: after git init, run ${command.join(' ')}.`);
  } else if (flags['no-install']) {
    console.log(`\nAfter installing, run ${command.join(' ')} once to turn on the pre-commit hook.`);
  } else {
    console.log(`\nTurning on the pre-commit hook: ${command.join(' ')}`);
    if (defaultRun(command, targetRoot) !== 0) throw new KitError(`"${command.join(' ')}" failed (see above). Run it again once the error is fixed.`);
  }
}

/** The packages, version warnings and backend notes `add` and `update` both report. */
function provideNeeds(plan, { targetRoot, flags, allowBuilds, setupNotes = {} }) {
  const pinned = (names) => names.map((name) => (plan.npm.versions[name] ? `${name}@${plan.npm.versions[name]}` : name));
  provide({ targetRoot, deps: pinned(plan.npm.missing), devDeps: pinned(plan.tooling), allowBuilds, flags, what: 'the packages they need' });
  for (const name of plan.npm.missing.filter((n) => setupNotes[n])) console.log(`\nSet up once: ${setupNotes[name]}`);
  for (const { name, yours, starter } of plan.npm.mismatched) {
    console.log(`\n${name} is ${yours} here; the kit was tested with ${starter}. Another major can break the components.`);
  }
  for (const item of plan.appBound) console.log(`\nEdit for your backend: ${item.name} (${item.why})`);
}

const MARKS = { patched: '~', updated: '~', added: '+', removed: '-', done: '=', manual: '!' };

/** Steps of files outside src/ (init, agent and lint files). `quiet` leaves out the unchanged ones. */
function printSteps(steps, { quiet = false } = {}) {
  for (const step of steps.filter((s) => !quiet || s.status !== 'done')) {
    console.log(`${MARKS[step.status]} ${step.file}: ${step.note}`);
    if (step.snippet) console.log(step.snippet.split('\n').map((line) => `    ${line}`).join('\n'));
  }
}

/** `--agent claude,cursor`: the names, checked. */
function agentsOf(flag) {
  const names = String(flag).split(',').map((name) => name.trim().toLowerCase()).filter(Boolean);
  const unknown = names.filter((name) => !AGENTS.includes(name));
  if (unknown.length || !names.length) throw new KitError(`Unknown agent "${unknown.join(', ') || flag}". Pick from: ${AGENTS.join(', ')}`);
  return names;
}

function printSynced(result, srcDir) {
  for (const { file: registryFile, rel, added, created, unmergeable } of result.registriesSynced) {
    const file = rel ?? registryFile;
    if (unmergeable) console.log(`\n${srcDir}/${file} has no object to merge into; add these by hand: ${added.join(', ')}`);
    else console.log(`\n${created ? 'Created' : 'Updated'} ${srcDir}/${file}: ${added.join(', ')}`);
  }
  for (const { barrel, rel, lines } of result.barrelsAdded) {
    console.log(`\n${result.dryRun ? 'Would add' : 'Added'} ${lines.length} export(s) to ${srcDir}/${rel ?? barrel}`);
  }
}

export const projectCommands = {
  init: {
    usage: 'kit init [--to <project>] [--framework vue|react] [--agent claude,cursor,codex,copilot] [--hooks] [--no-lint] [--no-install] [--src-dir src] [--layout standard|domain-driven|monorepo-ui]',
    summary: 'Prepare a Vite + Vue or Vite + React project: @ alias, Tailwind, tsconfig paths, the kit stylesheet, ESLint, Prettier and agent rules.',
    run({ flags }, { registry, templateRoot, framework }) {
      const { targetRoot, srcDir } = projectOf(flags);
      if (!existsSync(join(targetRoot, 'package.json'))) throw new KitError(`${targetRoot} has no package.json. Run it in your project, or pass --to.`);
      const agents = flags.agent ? agentsOf(flags.agent) : [];
      const steps = initProject({ targetRoot, srcDir, framework });
      const lint = flags['no-lint'] || !registry.lint ? null : initLint({ targetRoot, lint: registry.lint, templateRoot, hooks: Boolean(flags.hooks) });
      // The lock remembers the framework, so later commands need no --framework.
      const lock = readLock(targetRoot);
      writeLock(targetRoot, { ...lock, framework, layout: flags.layout ? resolveLayout(flags.layout).name : lock.layout, agents: [...new Set([...lock.agents, ...agents])] });
      printSteps([...steps, ...(lint?.steps ?? []), ...syncAgents({ targetRoot, registry, templateRoot })]);
      console.log('\n+ added, ~ changed, = already set up, ! yours is kept or do it by hand.');
      provide({ targetRoot, devDeps: lint?.missing ?? [], allowBuilds: registry.allowBuilds, flags, what: 'the lint and format tools' });
      if (flags.hooks) setUpHooks({ targetRoot, flags });
      if (lint?.steps.some((step) => step.file === 'package.json scripts.verify' && step.status === 'added')) {
        console.log('\n`pnpm verify` runs lint, format check, types, build, `pnpm audit` and a trivy scan, and skips any step it cannot run.\nThe scan needs trivy (brew install trivy). verify, audit:deps and the hooks use pnpm for now.');
      }
      if (agents.length) console.log(`\nAgent rules for ${agents.join(', ')}: kit add and kit update keep them in step with your items.`);
      console.log('\nNext: kit add <item...>   (see kit list)');
    },
  },

  add: {
    usage: 'kit add <item...> [--to <project>] [--framework vue|react] [--layout standard|domain-driven|monorepo-ui] [--dry-run] [--overwrite] [--no-install]',
    summary: 'Copy items and everything they need into the project and install their packages. Files you changed are kept.',
    run({ positional, flags }, { registry, sourceRoot, templateRoot }) {
      if (!positional.length) throw new KitError('Name at least one item: kit add form/input-text data-table   (see kit list)');
      const { targetRoot, srcDir } = projectOf(flags);
      const plan = planInstall({ registry, names: positional, sourceRoot, targetRoot, srcDir, layout: flags.layout });
      const result = applyInstall(plan, { sourceRoot, targetRoot, srcDir, overwrite: Boolean(flags.overwrite), dryRun: Boolean(flags['dry-run']) });

      const extra = plan.items.filter((item) => !positional.includes(item.name)).map((item) => item.name);
      console.log(`${positional.join(', ')}${extra.length ? `, and what they need: ${extra.join(', ')}` : ''}\n`);
      if (plan.viaPackage.length) console.log(`From ${plan.core.package} (installed with your packages), never copied: ${plan.viaPackage.join(', ')}\n`);
      const identical = plan.files.filter((f) => f.status === 'identical').length;
      console.log(`${result.dryRun ? 'Would write' : 'Wrote'} ${result.written.length} file(s)${identical ? `; ${identical} already up to date` : ''}.`);
      for (const entry of result.written) console.log(`  ${entry.status === 'new' ? '+' : '~'} ${srcDir}/${entry.rel ?? entry.file}`);
      if (result.skipped.length) {
        console.log(`\nKept ${result.skipped.length} file(s) that differ from the kit (--overwrite replaces them, kit update replaces only unedited ones):`);
        for (const entry of result.skipped) console.log(`  ! ${srcDir}/${entry.rel ?? entry.file}`);
      }
      printSynced(result, srcDir);
      if (!result.dryRun) {
        const agentSteps = syncAgents({ targetRoot, registry, templateRoot });
        if (agentSteps.some((step) => step.status !== 'done')) console.log('\nAgent rules:');
        printSteps(agentSteps, { quiet: true });
      }
      provideNeeds(plan, { targetRoot, flags, allowBuilds: registry.allowBuilds, setupNotes: registry.setupNotes });
      const obsolete = findObsolete({ targetRoot, srcDir, registry });
      if (obsolete.removable.length || obsolete.modified.length) {
        console.log(`\nThe kit no longer ships ${obsolete.removable.length + obsolete.modified.length} file(s) you have. kit update removes the unedited ones.`);
      }
    },
  },

  update: {
    usage: 'kit update [--to <project>] [--dry-run] [--no-install]',
    summary: 'Bring installed items to this kit version: replace unedited files, keep yours, remove dropped ones.',
    run({ flags }, { registry, sourceRoot, templateRoot }) {
      const { targetRoot, srcDir } = projectOf(flags);
      const dryRun = Boolean(flags['dry-run']);
      const update = planUpdate({ registry, sourceRoot, targetRoot, srcDir });
      const { result, obsolete } = applyUpdate(update, { registry, sourceRoot, targetRoot, srcDir, dryRun });
      const would = (verb, done) => (dryRun ? `Would ${verb}` : done);

      console.log(`${update.names.length} installed item(s).`);
      if (update.outdated.length) console.log(`\n${would('update', 'Updated')} ${update.outdated.length} file(s):`);
      for (const entry of update.outdated) console.log(`  ~ ${srcDir}/${entry.rel ?? entry.file}`);
      if (update.added.length) console.log(`\n${would('add', 'Added')} ${update.added.length} new file(s):`);
      for (const entry of update.added) console.log(`  + ${srcDir}/${entry.rel ?? entry.file}`);
      if (obsolete.removable.length) console.log(`\n${would('remove', 'Removed')} ${obsolete.removable.length} file(s) the kit no longer ships:`);
      for (const file of obsolete.removable) console.log(`  - ${srcDir}/${file}`);
      const kept = [...update.edited.map((entry) => entry.file), ...obsolete.modified];
      if (kept.length) {
        console.log(`\nKept ${kept.length} file(s) you edited. See what the kit changed with kit diff <item>, and merge it by hand:`);
        for (const file of kept) console.log(`  ! ${srcDir}/${file}${obsolete.modified.includes(file) ? (obsolete.coreFiles.has(file) ? ` (now in ${registry.core.package}: delete your copy)` : ' (no longer shipped)') : ''}`);
      }
      const outside = [...syncLint({ targetRoot, registry, templateRoot, dryRun }), ...syncAgents({ targetRoot, registry, templateRoot, dryRun })];
      if (outside.some((step) => step.status !== 'done')) console.log(`\n${dryRun ? 'Would sync' : 'Synced'} lint and agent files:`);
      printSteps(outside, { quiet: true });
      const quiet = outside.every((step) => step.status === 'done');
      const synced = Boolean(result && (result.barrelsAdded.length || result.registriesSynced.length));
      if (!update.outdated.length && !update.added.length && !obsolete.removable.length && !kept.length && quiet && !synced) console.log('Everything is up to date.');
      if (result) printSynced(result, srcDir);
      if (update.plan) provideNeeds(update.plan, { targetRoot, flags: { ...flags, 'dry-run': dryRun }, allowBuilds: registry.allowBuilds, setupNotes: registry.setupNotes });
    },
  },

  remove: {
    usage: 'kit remove <item...> [--to <project>] [--dry-run]',
    summary: 'Take items out: delete their files you did not edit, keep and list the ones you did.',
    run({ positional, flags }, { registry, sourceRoot, templateRoot }) {
      if (!positional.length) throw new KitError('Name at least one installed item: kit remove form/editor');
      const { targetRoot, srcDir } = projectOf(flags);
      const dryRun = Boolean(flags['dry-run']);
      const plan = planRemove({ registry, targetRoot, srcDir, names: positional });
      const result = applyRemove(plan, { registry, sourceRoot, targetRoot, srcDir, dryRun });

      console.log(`${dryRun ? 'Would delete' : 'Deleted'} ${result.deleted.size} file(s) of ${plan.names.join(', ')}:`);
      for (const file of result.deleted) console.log(`  - ${srcDir}/${file}`);
      const edited = plan.entries.filter((e) => e.status === 'edited' || e.status === 'untracked');
      if (edited.length) {
        console.log(`\nKept ${edited.length} file(s) you edited (now yours alone; delete them by hand if you do not need them):`);
        for (const entry of edited) console.log(`  ! ${srcDir}/${entry.rel ?? entry.file}`);
      }
      for (const { barrel, removed } of result.barrels) console.log(`\nRemoved ${removed} export(s) from ${srcDir}/${barrel}`);
      if (result.registryKeys.length) console.log(`\nRemoved from the Field registry: ${result.registryKeys.join(', ')}`);
      if (!dryRun) printSteps(syncAgents({ targetRoot, registry, templateRoot }), { quiet: true });
      if (plan.orphans.length) console.log(`\nNothing else needs these now: ${plan.orphans.join(', ')}. Remove them too with kit remove ${plan.orphans.join(' ')}`);
      if (plan.packages.length) console.log(`\nNo kit item uses these packages any more. If your own code does not either:\n  ${removeCommand(detectPackageManager(targetRoot), plan.packages).join(' ')}`);
    },
  },

  diff: {
    usage: 'kit diff [item...] [--to <project>]',
    summary: 'Before updating: which installed files differ from this kit version, or the changes of one item.',
    run({ positional, flags }, { registry, sourceRoot }) {
      const { targetRoot, srcDir } = projectOf(flags);
      if (!existsSync(join(targetRoot, LOCK_FILE))) throw new KitError(`${LOCK_FILE} not found in ${targetRoot}. Nothing was installed with "kit add" here.`);
      const lock = readLock(targetRoot);
      const names = positional.length ? positional : installedItems(registry, lock).map((item) => item.name);
      const plan = planInstall({ registry, names, sourceRoot, targetRoot, srcDir, layout: flags.layout });
      const files = plan.files.filter((entry) => entry.status !== 'identical' && (!positional.length || positional.includes(entry.item)));
      const yours = (entry) => entry.status === 'differs' && lock.files[entry.file] !== hashText(readFileSync(entry.to, 'utf8'));

      if (positional.length) {
        if (!files.length) return console.log(`${positional.join(', ')}: your copy matches the kit.`);
        for (const entry of files) {
          const current = entry.status === 'new' ? '' : readFileSync(entry.to, 'utf8');
          console.log(unifiedDiff(current, entry.text, { from: `${srcDir}/${entry.rel ?? entry.file} (${entry.status === 'new' ? 'not in your project' : yours(entry) ? 'yours, edited' : 'yours'})`, to: `${srcDir}/${entry.rel ?? entry.file} (kit)` }));
        }
        return console.log(files.some(yours) ? 'kit update keeps the files you edited: merge these changes by hand.' : 'kit update applies these changes.');
      }
      const groups = [
        ['Changed in the kit (kit update replaces them):', files.filter((e) => e.status === 'differs' && !yours(e))],
        ['New in the kit (kit update adds them):', files.filter((e) => e.status === 'new')],
        ['You edited (kit update keeps them; see kit diff <item>):', files.filter(yours)],
      ];
      const obsolete = findObsolete({ targetRoot, srcDir, registry });
      for (const [title, list] of groups.filter(([, list]) => list.length)) {
        console.log(`${title}\n${list.map((e) => `  ${e.item}: ${srcDir}/${e.rel ?? e.file}`).join('\n')}\n`);
      }
      if (obsolete.removable.length || obsolete.modified.length) {
        console.log(`No longer shipped (kit update deletes the unedited ones):\n${[...obsolete.removable, ...obsolete.modified].map((f) => `  ${srcDir}/${f}`).join('\n')}\n`);
      }
      if (!files.length && !obsolete.removable.length && !obsolete.modified.length) console.log('Your copies match the kit.');
    },
  },

  list: {
    usage: 'kit list [--framework vue|react] [--type component|composable|hook|lib|util|tokens|types]',
    summary: 'Every item you can add for your framework, with what it is for.',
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
      if (registry.core?.items.includes(item.name)) console.log(`\nAlso in ${registry.core.package}: it is never copied: projects import it from there.`);
      console.log(others.length ? `\nAdding it also adds ${others.length} item(s): ${others.join(', ')}` : '\nIt needs no other item.');
    },
  },

  mcp: {
    usage: 'kit mcp [--framework vue|react]',
    summary: 'Run the kit as an MCP server (stdio): an AI assistant looks up items, their source, the guides and the rules. Read-only.',
    run({ flags }, { registries, defaultFramework, guidesDir, paths, version }) {
      const tools = createKitTools({ registries, bundleOf: paths.bundleOf, guidesDir, defaultFramework });
      // stdout carries the protocol: anything else goes to stderr.
      console.error(`kit mcp ${version}: ${defaultFramework ?? 'no'} default framework; waiting for an MCP client on stdin.`);
      return serve({ tools, serverInfo: { name: 'masarat-kit', version }, input: process.stdin, output: process.stdout });
    },
  },
};
