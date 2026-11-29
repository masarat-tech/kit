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
const project = join(scratch, 'project');
mkdirSync(project);
writeFileSync(join(project, 'package.json'), '{}');

const out = run(kit, ['add', '--no-install', 'ui/button', 'utils/format', 'lib/table', '--to', project], consumer);
console.log(out.split('\n').slice(0, 3).join('\n'));

const walk = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)]));
const written = walk(join(project, 'src')).length;
const mustExist = ['src/components/ui/button/Button.vue', 'src/utils/format/index.ts', 'src/lib/table/index.ts', 'src/components/index.ts'];
const missing = mustExist.filter((file) => !existsSync(join(project, file)));
if (missing.length || !written) {
  console.error(`FAILED: missing ${missing.join(', ')}`);
  process.exit(1);
}

// What the package installs must be byte-identical to what the starter would install.
const starter = resolve(home, '..', '..', 'vue-starter-project', 'src');
const differs = existsSync(starter) ? mustExist.slice(0, 3).filter((file) => readFileSync(join(project, file), 'utf8') !== readFileSync(join(starter, file.replace(/^src\//, '')), 'utf8')) : [];
if (differs.length) {
  console.error(`FAILED: differs from the starter: ${differs.join(', ')}`);
  process.exit(1);
}
// init writes the lint files from the bundle; dotfiles must survive npm pack.
run(kit, ['init', '--no-install', '--hooks', '--agent', 'claude,cursor,codex,copilot', '--to', project], consumer);
const lintFiles = ['eslint.config.ts', '.prettierrc', '.prettierignore', '.husky/pre-commit'];
const lintMissing = lintFiles.filter((file) => !existsSync(join(project, file)) || (existsSync(join(starter, '..', file)) && readFileSync(join(project, file), 'utf8') !== readFileSync(join(starter, '..', file), 'utf8')));
if (lintMissing.length) {
  console.error(`FAILED: init did not write the kit's ${lintMissing.join(', ')}`);
  process.exit(1);
}
console.log(`init wrote ${lintFiles.join(', ')} from the tarball`);
const agentFiles = ['.claude/rules/kit/overview.md', '.claude/rules/kit/tables.md', '.claude/skills/verify/SKILL.md', '.cursor/rules/kit-tables.mdc', '.agents/rules/kit/tables.md', '.agents/skills/verify/SKILL.md', '.github/instructions/kit-tables.instructions.md', '.github/skills/verify/SKILL.md', 'AGENTS.md'];
const agentMissing = agentFiles.filter((file) => !existsSync(join(project, file)));
if (agentMissing.length) {
  console.error(`FAILED: init --agent did not write ${agentMissing.join(', ')}`);
  process.exit(1);
}
console.log(`init --agent wrote the rules and skills for 4 agents (${agentFiles.length} checked)`);

const leaked = walk(installed).filter((file) => /spec\.ts$|node_modules\/.*node_modules/.test(file));
console.log(`installed ${written} file(s) from the tarball; no starter needed; ${leaked.length} spec file(s) in the package`);
console.log('PACK TRIAL OK');
