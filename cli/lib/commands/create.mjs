// Starting points: `kit create` (a new project from an architecture), `kit templates` (the list)
// and `kit app` (apps of a monorepo). None of them needs an existing project.
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { basename, join, resolve } from 'node:path';
import { createInterface } from 'node:readline/promises';
import { spawnSync } from 'node:child_process';
import { APP_ARCHS, addApp, archOf, findMonorepo, freePort, listApps, monorepoFramework, removeApp, validateName } from '../apps.mjs';
import { KitError } from '../errors.mjs';
import { fetchTemplate } from '../fetchTemplate.mjs';
import { defaultRun, detectPackageManager } from '../packageManager.mjs';
import { ARCHITECTURES, findTemplate, loadTemplates } from '../templates.mjs';

const FRAMEWORK_CHOICES = ['vue', 'react'];

/** Asks one question when the flag is missing; in a script (no terminal) it names the flag instead. */
async function choose(value, { flag, question, options }) {
  if (value) {
    if (!options.includes(value)) throw new KitError(`--${flag} "${value}" is not one of: ${options.join(', ')}.`);
    return value;
  }
  if (!process.stdin.isTTY) throw new KitError(`Say which with --${flag} ${options.join('|')}.`);
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  try {
    const answer = (await rl.question(`${question} (${options.join('/')}, default ${options[0]}): `)).trim().toLowerCase();
    if (!answer) return options[0];
    if (!options.includes(answer)) throw new KitError(`"${answer}" is not one of: ${options.join(', ')}.`);
    return answer;
  } finally {
    rl.close();
  }
}

const packageName = (folder) => basename(folder).toLowerCase().replace(/[^a-z0-9-_.]+/g, '-').replace(/^[-._]+/, '') || 'my-app';

function install(root, flags) {
  const manager = detectPackageManager(root);
  const command = [manager, 'install'];
  if (flags['no-install']) return console.log(`\nInstall the packages: ${command.join(' ')}`);
  console.log(`\nInstalling with ${manager}…`);
  if (defaultRun(command, root) !== 0) console.warn(`kit: "${command.join(' ')}" failed (see above). Fix the error and run it again.`);
}

const scriptsOf = (root) => {
  const file = join(root, 'package.json');
  return existsSync(file) ? (JSON.parse(readFileSync(file, 'utf8')).scripts ?? {}) : {};
};

export const scaffoldCommands = {
  create: {
    usage: 'kit create <folder> [--framework vue|react] [--arch standard|domain-driven|monorepo|nuxt|next] [--ref <tag>] [--source <dir>] [--no-install] [--no-git]',
    summary: 'Start a new project from an architecture (a working example that already uses the kit) instead of from scratch.',
    async run({ positional, flags }) {
      const [folder] = positional;
      if (!folder) throw new KitError('Name the folder: kit create my-app   (kit templates lists the architectures)');
      const data = loadTemplates();
      const arch = await choose(flags.arch, { flag: 'arch', question: 'Architecture', options: ARCHITECTURES });
      // Nuxt is Vue and Next is React: no question needed.
      const fixed = { nuxt: 'vue', next: 'react' }[arch];
      const framework = fixed ?? (await choose(flags.framework, { flag: 'framework', question: 'Framework', options: FRAMEWORK_CHOICES }));
      if (fixed && flags.framework && flags.framework !== fixed) throw new KitError(`"${arch}" is for ${fixed}, not ${flags.framework}.`);
      const template = findTemplate(data, { framework, arch });

      const dest = resolve(folder);
      if (existsSync(dest) && readdirSync(dest).length) throw new KitError(`${dest} is not empty.`);
      console.log(`Creating ${folder} from ${template.id} (${template.description})`);
      const created = !existsSync(dest);
      try {
        const got = await fetchTemplate(template, dest, { ref: flags.ref, source: flags.source });
        console.log(`  from ${got.from}`);
        const file = join(dest, 'package.json');
        if (existsSync(file)) {
          const pkg = JSON.parse(readFileSync(file, 'utf8'));
          pkg.name = packageName(dest);
          writeFileSync(file, `${JSON.stringify(pkg, null, 2)}\n`);
        }
      } catch (error) {
        if (created) rmSync(dest, { recursive: true, force: true });
        throw error;
      }
      if (!flags['no-git'] && !existsSync(join(dest, '.git'))) spawnSync('git', ['init', '-q'], { cwd: dest, stdio: 'ignore' });
      install(dest, flags);
      const run = detectPackageManager(dest);
      const scripts = scriptsOf(dest);
      console.log(`\nDone. Next:\n  cd ${folder}\n  ${run} ${scripts.dev ? (run === 'npm' ? 'run dev' : 'dev') : 'run'}\n\nAdd more of the kit with: npx @masarat-tech/kit add <item>   (kit list shows them)`);
    },
  },

  templates: {
    usage: 'kit templates',
    summary: 'The architectures kit create can start from.',
    run() {
      const { templates, examples } = loadTemplates();
      const width = Math.max(...templates.map((t) => t.id.length));
      console.log(templates.map((t) => `  ${t.id.padEnd(width)}  ${t.framework.padEnd(5)}  ${t.arch.padEnd(13)}  ${t.description}`).join('\n'));
      console.log(`\nkit create <folder> --arch <arch> [--framework vue|react]\nThe examples live in https://github.com/${examples}.`);
    },
  },

  app: {
    usage: 'kit app add <name> [--arch base|domain-driven|website] [--port N] | remove <name> | list   (run inside a monorepo, --to picks it)',
    summary: 'Add an app to a monorepo from an architecture, remove one, or list them.',
    async run({ positional, flags }) {
      const [action, rawName] = positional;
      const root = findMonorepo(flags.to ?? process.cwd());
      if (!root) throw new KitError('Not inside a monorepo (needs pnpm-workspace.yaml and turbo.json). Start one with: kit create my-repo --arch monorepo');

      if (action === 'list') {
        const width = Math.max(...listApps(root).map((a) => a.dir.length));
        for (const app of listApps(root)) console.log(`  ${app.dir.padEnd(width)}  ${app.kind.padEnd(5)}  :${app.port}  ${app.name}${app.protected ? '  (template app)' : ''}`);
        return;
      }
      if (action !== 'add' && action !== 'remove') throw new KitError('Use: kit app add <name> | kit app remove <name> | kit app list');
      if (!rawName) throw new KitError(`Name the app: kit app ${action} <name>`);

      const manager = detectPackageManager(root);
      const refresh = () => {
        if (flags['no-install']) return console.log(`\nRegister the change: ${manager} install`);
        if (defaultRun([manager, 'install'], root) !== 0) console.warn(`kit: "${manager} install" failed (see above). Run it again once fixed.`);
      };

      if (action === 'remove') {
        const name = rawName.replace(/^@workspace\//, '').replace(/^apps\//, '');
        const { scripts } = removeApp({ root, name });
        console.log(`Removed apps/${name}${scripts.length ? ` and the scripts ${scripts.join(', ')}` : ''}.`);
        return refresh();
      }

      const name = validateName(rawName);
      const arch = archOf(flags.arch ?? 'base');
      const port = flags.port ? Number(flags.port) : freePort(listApps(root));
      if (!Number.isInteger(port) || port < 1 || port > 65535) throw new KitError(`Invalid port "${flags.port}".`);
      const framework = monorepoFramework(root);
      const template = findTemplate(loadTemplates(), { framework, arch: 'monorepo' });
      const app = await addApp({ root, name, arch, port, source: flags.source, ref: flags.ref, template });
      console.log(`Created ${app.dir} (${APP_ARCHS[arch].label}, ${app.kind}) on port ${app.port}.\nScripts added to the root package.json: dev:${name}, build:${name}`);
      refresh();
      console.log(`\nRun it: ${manager} run dev:${name}`);
    },
  },
};
