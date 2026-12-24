#!/usr/bin/env node
// kit: copies the shared pieces of the starter into your project; then they are yours.
// `kit help` lists the commands, `kit <command> --help` shows one. The commands live in lib/commands.
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { BUNDLE_DIR } from '../lib/bundle.mjs';
import { TEMPLATE_DIR } from '../lib/lint.mjs';
import { maintainCommands } from '../lib/commands/maintain.mjs';
import { projectCommands } from '../lib/commands/project.mjs';
import { scaffoldCommands } from '../lib/commands/create.mjs';
import { KitError } from '../lib/install.mjs';
import { FRAMEWORKS, descriptionsFor, detectFramework, resolveConfig } from '../lib/frameworks.mjs';
import { maintained } from '../lib/maintain.mjs';

const home = resolve(dirname(fileURLToPath(import.meta.url)), '..');
// One registry and one bundle of copied files per framework.
const paths = {
  home,
  registryOf: (framework) => join(home, 'registry', `${framework}.json`),
  bundleOf: (framework) => join(home, BUNDLE_DIR, framework),
};
const commands = { ...scaffoldCommands, ...projectCommands, ...maintainCommands };
const VALUE_FLAGS = ['to', 'source', 'src-dir', 'type', 'agent', 'framework', 'layout', 'arch', 'ref', 'port'];

function parse(argv) {
  const positional = [];
  const flags = {};
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (!arg.startsWith('--')) {
      positional.push(arg);
      continue;
    }
    const [key, inline] = arg.slice(2).split(/=(.*)/s);
    if (!VALUE_FLAGS.includes(key)) {
      flags[key] = true;
      continue;
    }
    const value = inline ?? argv[++i];
    if (!value || value.startsWith('--')) throw new KitError(`--${key} needs a value.`);
    flags[key] = value;
  }
  return { positional, flags };
}

function help() {
  const section = (title, group) => {
    const width = Math.max(...Object.keys(group).map((name) => name.length));
    return `${title}\n${Object.entries(group).map(([name, c]) => `  ${name.padEnd(width)}  ${c.summary}`).join('\n')}`;
  };
  console.log(
    `Usage: kit <command> [options]\n\n${section('Start a project:', scaffoldCommands)}\n\n${section('In your project:', projectCommands)}\n\n${section('Making a kit release (needs the starter):', maintainCommands)}\n\n` +
      'Run "kit <command> --help" for its options. --to defaults to the current folder.'
  );
}

const loadRegistry = (framework) => {
  const file = paths.registryOf(framework);
  if (!existsSync(file)) throw new KitError(`${file} not found. Run "kit build" first.`);
  return JSON.parse(readFileSync(file, 'utf8'));
};

/**
 * What a command reads. A project command works for one framework: `--framework`, else the one the
 * project records or depends on. Its files come from `--source`, else the starter next to the kit
 * (development), else the files/<framework>/ folder a published package carries. build and check
 * work for every framework (or the one `--framework` names) and read the starters themselves, so
 * the bundle does not count for them.
 */
async function contextFor(name, flags) {
  const rawConfig = (await import('../kit.config.mjs')).default;
  const descriptions = (await import('../descriptions.mjs')).default;

  if (name in scaffoldCommands) return { paths };

  if (name in maintainCommands) {
    if (flags.source && !flags.framework) throw new KitError('--source is one starter: say which with --framework vue|react.');
    const targets = maintained({ rawConfig, descriptions, home, only: flags.framework ?? null, source: flags.source ?? null });
    for (const target of targets) {
      if (!existsSync(target.sourceRoot)) throw new KitError(`"kit ${name}" needs the ${target.framework} starter (${target.sourceRoot}). Pass --source <dir> with --framework ${target.framework}.`);
    }
    const registries = name === 'check' ? Object.fromEntries(targets.map((t) => [t.framework, loadRegistry(t.framework)])) : null;
    return { targets, registries, paths };
  }

  // The MCP server serves both kits; the framework only picks the default of a tool call.
  if (name === 'mcp') {
    const registries = Object.fromEntries(FRAMEWORKS.map((framework) => [framework, loadRegistry(framework)]));
    let defaultFramework = flags.framework ?? null;
    if (!defaultFramework) {
      try {
        defaultFramework = detectFramework(resolve(flags.to ?? process.cwd()));
      } catch {
        // not in a project: every tool call names its framework
      }
    }
    return { registries, defaultFramework, guidesDir: join(home, 'guides'), paths, version: JSON.parse(readFileSync(join(home, 'package.json'), 'utf8')).version };
  }

  const targetRoot = resolve(flags.to ?? process.cwd());
  if (!existsSync(targetRoot)) throw new KitError(`Project not found: ${targetRoot}`);
  const framework = detectFramework(targetRoot, flags.framework);
  const config = resolveConfig(rawConfig, framework);
  const starter = resolve(home, config.source);
  const bundle = paths.bundleOf(framework);
  const sourceRoot = flags.source ? resolve(flags.source) : existsSync(starter) ? starter : existsSync(bundle) ? bundle : null;
  if (!sourceRoot) throw new KitError(`No kit files found (${bundle}). Reinstall the kit, or pass --source <dir>.`);
  // The root files init writes: next to src/ in a starter, in their own folder in the bundle.
  const templateRoot = sourceRoot === bundle ? join(bundle, TEMPLATE_DIR) : join(sourceRoot, '..');
  return { config, framework, descriptions: descriptionsFor(descriptions, framework), sourceRoot, templateRoot, paths, registry: loadRegistry(framework) };
}

const [name, ...rest] = process.argv.slice(2);
try {
  if (!name || name === 'help' || name === '--help' || name === '-h') help();
  else if (!commands[name]) throw new KitError(`Unknown command "${name}". Run "kit help".`);
  else {
    const args = parse(rest);
    if (args.flags.help) console.log(`${commands[name].usage}\n\n${commands[name].summary}`);
    else await commands[name].run(args, await contextFor(name, args.flags));
  }
} catch (error) {
  if (!(error instanceof KitError)) throw error;
  console.error(`kit: ${error.message}`);
  process.exitCode = 1;
}
