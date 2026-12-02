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
import { KitError } from '../lib/install.mjs';

const home = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const paths = { home, registry: join(home, 'registry.json'), bundle: join(home, BUNDLE_DIR) };
const commands = { ...projectCommands, ...maintainCommands };
const VALUE_FLAGS = ['to', 'source', 'src-dir', 'type', 'agent'];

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
    `Usage: kit <command> [options]\n\n${section('In your project:', projectCommands)}\n\n${section('Making a kit release (needs the starter):', maintainCommands)}\n\n` +
      'Run "kit <command> --help" for its options. --to defaults to the current folder.'
  );
}

const loadRegistry = () => {
  if (!existsSync(paths.registry)) throw new KitError('registry.json not found. Run "kit build" first.');
  return JSON.parse(readFileSync(paths.registry, 'utf8'));
};

/**
 * What a command reads. The files come from `--source`, else the starter next to the kit
 * (development), else the files/ folder a published package carries. build and check read the
 * starter itself, so the bundle does not count for them.
 */
async function contextFor(name, flags) {
  const config = (await import('../kit.config.mjs')).default;
  const descriptions = (await import('../descriptions.mjs')).default;
  const maintaining = name in maintainCommands;
  const starter = resolve(home, config.source);
  const sourceRoot = flags.source
    ? resolve(flags.source)
    : existsSync(starter)
      ? starter
      : !maintaining && existsSync(paths.bundle)
        ? paths.bundle
        : null;
  if (!sourceRoot) {
    throw new KitError(maintaining ? `"kit ${name}" needs the starter (${starter}). Pass --source <dir>.` : `No kit files found (${paths.bundle}). Reinstall the kit, or pass --source <dir>.`);
  }
  // The root files init writes: next to src/ in a starter, in their own folder in the bundle.
  const templateRoot = sourceRoot === paths.bundle ? join(paths.bundle, TEMPLATE_DIR) : join(sourceRoot, '..');
  return { config, descriptions, sourceRoot, templateRoot, paths, registry: name === 'build' ? null : loadRegistry() };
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
