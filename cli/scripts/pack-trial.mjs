// Proves the published package works without the repository: packs the CLI, installs the tarball in
// an empty folder, hides nothing (the starter is not reachable from there) and runs `kit add` and
// `kit init`.
// Usage: node scripts/pack-trial.mjs
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const home = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const run = (cmd, args, cwd) => execFileSync(cmd, args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });

const scratch = mkdtempSync(join(tmpdir(), 'kit-pack-'));
// `prepack` prints its own lines before npm's JSON, so parse from the last line that starts the array.
const packOutput = run('npm', ['pack', '--json', '--pack-destination', scratch], home);
const packed = JSON.parse(packOutput.slice(packOutput.lastIndexOf('\n[') + 1))[0];
console.log(`packed ${packed.filename}: ${packed.entryCount} files, ${(packed.size / 1024).toFixed(0)} kB`);

const tarball = join(scratch, packed.filename);
const consumer = join(scratch, 'consumer');
mkdirSync(consumer);
writeFileSync(join(consumer, 'package.json'), '{"name":"consumer","private":true}');
run('npm', ['install', '--no-audit', '--no-fund', tarball], consumer);

const installed = join(consumer, 'node_modules', '@masarat-tech', 'kit');
// The `kit` command npm links from `bin` (what npx runs): a bad bin entry is dropped at publish.
const kit = join(consumer, 'node_modules', '.bin', 'kit');
if (!existsSync(kit)) {
  console.error('FAILED: the package has no kit command (check "bin" in package.json)');
  process.exit(1);
}
const walk = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)]));
const fail = (message) => {
  console.error(`FAILED: ${message}`);
  process.exit(1);
};

// What each kit must put in a project from the tarball alone.
const KITS = {
  vue: {
    dep: { vue: '^3.5.0' },
    starter: resolve(home, '..', '..', 'vue-starter-project', 'src'),
    mustExist: ['src/components/ui/button/Button.vue', 'src/components/index.ts'],
  },
  react: {
    dep: { react: '^19.0.0' },
    starter: resolve(home, '..', '..', 'react-starter-project', 'src'),
    mustExist: ['src/components/ui/button/Button.tsx', 'src/components/index.ts'],
  },
};

for (const [framework, kitSpec] of Object.entries(KITS)) {
  const project = join(scratch, `project-${framework}`);
  mkdirSync(project);
  writeFileSync(join(project, 'package.json'), JSON.stringify({ dependencies: kitSpec.dep }));

  const out = run(kit, ['add', '--no-install', 'ui/button', 'utils/format', 'lib/table', '--to', project], consumer);
  console.log(`${framework}: ${out.split('\n').slice(0, 3).join(' | ')}`);

  const written = walk(join(project, 'src')).length;
  const missing = kitSpec.mustExist.filter((file) => !existsSync(join(project, file)));
  if (missing.length || !written) fail(`${framework}: missing ${missing.join(', ')}`);
  // Core items (utils/format, lib/table) come from the kit-core package and are never copied.
  const copiedCore = ['src/utils/format/index.ts', 'src/lib/table/index.ts'].filter((file) => existsSync(join(project, file)));
  if (copiedCore.length) fail(`${framework}: core files were copied: ${copiedCore.join(', ')}`);
  if (JSON.parse(readFileSync(join(project, 'kit.lock.json'), 'utf8')).framework !== framework) fail(`${framework}: the lock does not record the framework`);

  // What the package installs must be byte-identical to what the starter would install.
  const starter = kitSpec.starter;
  const differs = existsSync(starter) ? kitSpec.mustExist.slice(0, 1).filter((file) => readFileSync(join(project, file), 'utf8') !== readFileSync(join(starter, file.replace(/^src\//, '')), 'utf8')) : [];
  if (differs.length) fail(`${framework}: differs from the starter: ${differs.join(', ')}`);

  // init writes the lint files from the bundle; dotfiles must survive npm pack.
  run(kit, ['init', '--no-install', '--hooks', '--agent', 'claude,cursor,codex,copilot', '--to', project], consumer);
  const lintFiles = ['eslint.config.ts', '.prettierrc', '.prettierignore', '.husky/pre-commit'];
  const lintMissing = lintFiles.filter((file) => !existsSync(join(project, file)) || (existsSync(join(starter, '..', file)) && readFileSync(join(project, file), 'utf8') !== readFileSync(join(starter, '..', file), 'utf8')));
  if (lintMissing.length) fail(`${framework}: init did not write the kit's ${lintMissing.join(', ')}`);
  console.log(`${framework}: init wrote ${lintFiles.join(', ')} from the tarball`);
  const agentFiles = ['.claude/rules/kit/overview.md', '.claude/rules/kit/tables.md', '.claude/skills/verify/SKILL.md', '.cursor/rules/kit-tables.mdc', '.agents/rules/kit/tables.md', '.agents/skills/verify/SKILL.md', '.github/instructions/kit-tables.instructions.md', '.github/skills/verify/SKILL.md', 'AGENTS.md'];
  const agentMissing = agentFiles.filter((file) => !existsSync(join(project, file)));
  if (agentMissing.length) fail(`${framework}: init --agent did not write ${agentMissing.join(', ')}`);
  console.log(`${framework}: init --agent wrote the rules and skills for 4 agents (${agentFiles.length} checked); ${written} file(s) from the tarball`);
}

const leaked = walk(installed).filter((file) => /spec\.tsx?$|node_modules\/.*node_modules/.test(file));
if (leaked.length) fail(`${leaked.length} spec file(s) in the package`);
console.log('no starter needed; no spec files in the package');
console.log('PACK TRIAL OK');
