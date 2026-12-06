import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { BLOCK_END, BLOCK_START, describeAgents, parseRule, renderAgentFiles } from '../lib/agents.mjs';
import { readLock, writeLock } from '../lib/lock.mjs';
import { syncAgentsBlock, syncProjectFiles } from '../lib/projectFiles.mjs';
import rawConfig from '../kit.config.mjs';
import { resolveConfig } from '../lib/frameworks.mjs';

const config = resolveConfig(rawConfig, 'vue');

const home = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const cli = join(home, 'bin', 'kit.mjs');
const tmp = () => mkdtempSync(join(tmpdir(), 'kit-agents-'));
const write = (root, file, text) => {
  mkdirSync(dirname(join(root, file)), { recursive: true });
  writeFileSync(join(root, file), text);
};
const read = (root, file) => readFileSync(join(root, file), 'utf8');

/** A starter with three kit rules and a skill. */
function starter() {
  const root = tmp();
  write(root, '.claude/rules/kit/overview.md', '# Kit overview\n\nUse the kit.\n');
  write(root, '.claude/rules/kit/forms.md', '---\npaths:\n  - "**/*.vue"\n  - "src/components/form/**"\n---\n\n# Kit forms\n\nBind by name.\n');
  write(root, '.claude/rules/kit/components.md', '---\npaths:\n  - "**/*.vue"\n---\n\n# Kit components\n\nReuse.\n');
  write(root, '.claude/skills/verify/SKILL.md', '---\nname: verify\n---\n\nRun checks.\n');
  const spec = describeAgents(
    {
      rules: { '.claude/rules/kit/overview.md': [], '.claude/rules/kit/forms.md': ['form/shared'], '.claude/rules/kit/components.md': ['type:component'] },
      skills: { '.claude/skills/verify': [] },
    },
    root
  );
  return { root, spec };
}
const item = (name, type = 'lib') => ({ name, type });

test('parseRule reads the globs, the title and the body', () => {
  const rule = parseRule('---\r\npaths:\r\n  - "**/*.vue"\r\n  - src/x/**\r\n---\r\n\r\n# Forms\r\n\r\nText.\r\n');
  assert.deepEqual(rule.paths, ['**/*.vue', 'src/x/**']);
  assert.equal(rule.title, 'Forms');
  assert.equal(rule.body, '# Forms\n\nText.\n');
  assert.deepEqual(parseRule('# Always\n').paths, []);
});

test('a rule ships with its items: [] always, type:component with any component, a name with that item', () => {
  const { root, spec } = starter();
  const paths = (installed) => [...renderAgentFiles({ spec, templateRoot: root, agents: ['claude'], installed }).files.keys()].sort();

  assert.deepEqual(paths([]), ['.claude/rules/kit/overview.md', '.claude/skills/verify/SKILL.md']);
  assert.deepEqual(paths([item('ui/button', 'component')]), ['.claude/rules/kit/components.md', '.claude/rules/kit/overview.md', '.claude/skills/verify/SKILL.md']);
  assert.ok(paths([item('form/shared', 'component')]).includes('.claude/rules/kit/forms.md'));
});

test('each agent gets its own format from the same rule', () => {
  const { root, spec } = starter();
  const installed = [item('form/shared', 'component')];
  const { files } = renderAgentFiles({ spec, templateRoot: root, agents: ['claude', 'cursor', 'copilot'], installed });

  assert.equal(files.get('.claude/rules/kit/forms.md'), read(root, '.claude/rules/kit/forms.md'), 'Claude reads the rule as it is');
  assert.equal(files.get('.cursor/rules/kit-forms.mdc'), '---\ndescription: Kit forms\nglobs: **/*.vue, src/components/form/**\nalwaysApply: false\n---\n\n# Kit forms\n\nBind by name.\n');
  assert.match(files.get('.cursor/rules/kit-overview.mdc'), /^---\ndescription: Kit overview\nalwaysApply: true\n---/);
  assert.equal(files.get('.github/instructions/kit-forms.instructions.md'), '---\napplyTo: "**/*.vue,src/components/form/**"\n---\n\n# Kit forms\n\nBind by name.\n');
  assert.match(files.get('.github/instructions/kit-overview.instructions.md'), /^---\napplyTo: "\*\*"\n---/);
  assert.ok(files.has('.github/skills/verify/SKILL.md'));
  assert.ok(files.has('.agents/skills/verify/SKILL.md'), 'Cursor reads skills from .agents/skills');
});

test('Codex gets an AGENTS.md block that lists each rule with its globs; Copilot then skips its own overview', () => {
  const { root, spec } = starter();
  const { files, block } = renderAgentFiles({ spec, templateRoot: root, agents: ['codex', 'copilot', 'cursor'], installed: [item('form/shared', 'component')] });

  assert.match(block, /^# Kit overview\n\nUse the kit\./);
  assert.match(block, /- `\.agents\/rules\/kit\/forms\.md` \(Kit forms\): `\*\*\/\*\.vue`, `src\/components\/form\/\*\*`/);
  assert.match(block, /Skills \(`verify`\) are in `\.agents\/skills\/`/);
  assert.ok(files.has('.agents/rules/kit/forms.md'));
  assert.equal(files.has('.agents/rules/kit/overview.md'), false, 'the overview is the block itself');
  assert.equal(files.has('.github/instructions/kit-overview.instructions.md'), false);
  assert.equal([...files.keys()].filter((p) => p === '.agents/skills/verify/SKILL.md').length, 1, 'Codex and Cursor share one skills folder');
  assert.equal(renderAgentFiles({ spec, templateRoot: root, agents: ['claude'], installed: [] }).block, null);
});

test('project files: added, then up to date; an unedited copy is replaced or removed, an edited one is kept', () => {
  const root = tmp();
  const sync = (wanted) => syncProjectFiles({ targetRoot: root, kind: 'agents', wanted: new Map(Object.entries(wanted)) });
  const statuses = (steps) => Object.fromEntries(steps.map((s) => [s.file, s.status]));

  assert.deepEqual(statuses(sync({ 'a.md': 'A1\n', 'b.md': 'B1\n', 'c.md': 'C1\n' })), { 'a.md': 'added', 'b.md': 'added', 'c.md': 'added' });
  assert.deepEqual(statuses(sync({ 'a.md': 'A1\n', 'b.md': 'B1\n', 'c.md': 'C1\n' })), { 'a.md': 'done', 'b.md': 'done', 'c.md': 'done' });

  write(root, 'b.md', 'B1 mine\n');
  write(root, 'c.md', 'C1 mine\n');
  const next = statuses(sync({ 'a.md': 'A2\n', 'b.md': 'B2\n' }));
  assert.deepEqual(next, { 'a.md': 'updated', 'b.md': 'manual', 'c.md': 'manual' });
  assert.equal(read(root, 'a.md'), 'A2\n');
  assert.equal(read(root, 'b.md'), 'B1 mine\n');
  assert.equal(read(root, 'c.md'), 'C1 mine\n', 'a dropped file you edited stays');

  assert.deepEqual(statuses(sync({})), { 'a.md': 'removed', 'b.md': 'manual', 'c.md': 'manual' });
  assert.equal(existsSync(join(root, 'a.md')), false);
});

test('the AGENTS.md block: created, added after your text, replaced while unedited, kept once you edit it', () => {
  const fresh = tmp();
  syncAgentsBlock({ targetRoot: fresh, text: 'Kit v1' });
  assert.equal(read(fresh, 'AGENTS.md'), `${BLOCK_START}\nKit v1\n${BLOCK_END}\n`);

  const root = tmp();
  write(root, 'AGENTS.md', '# Mine\r\n\r\nNotes.\r\n');
  assert.equal(syncAgentsBlock({ targetRoot: root, text: 'Kit v1' }).status, 'added');
  assert.equal(read(root, 'AGENTS.md'), `# Mine\r\n\r\nNotes.\r\n\r\n${BLOCK_START}\r\nKit v1\r\n${BLOCK_END}\r\n`, 'your text and line endings stay');
  assert.equal(syncAgentsBlock({ targetRoot: root, text: 'Kit v1' }).status, 'done');

  assert.equal(syncAgentsBlock({ targetRoot: root, text: 'Kit v2' }).status, 'updated');
  assert.match(read(root, 'AGENTS.md'), /^# Mine\r\n\r\nNotes\.\r\n\r\n.*\r\nKit v2\r\n/);

  write(root, 'AGENTS.md', read(root, 'AGENTS.md').replace('Kit v2', 'Kit v2 plus my line'));
  assert.equal(syncAgentsBlock({ targetRoot: root, text: 'Kit v3' }).status, 'manual');
  assert.match(read(root, 'AGENTS.md'), /my line/);
});

test('the lock keeps src files, project files and agents apart', () => {
  const root = tmp();
  writeLock(root, { files: { 'utils/a.ts': 'h1' }, project: { 'x.md': { hash: 'h2', kind: 'agents' } }, agents: ['cursor', 'claude'] });
  assert.deepEqual(readLock(root), { version: 1, framework: null, files: { 'utils/a.ts': 'h1' }, project: { 'x.md': { hash: 'h2', kind: 'agents' } }, agents: ['claude', 'cursor'] });
  writeLock(root, { files: {} });
  assert.deepEqual(JSON.parse(read(root, 'kit.lock.json')), { version: 1, files: {} }, 'empty parts are left out');
  writeLock(root, { framework: 'react', files: {} });
  assert.equal(readLock(root).framework, 'react', 'the framework is remembered');
});

test('cli: init --agent writes the base rules, add brings the rules of its items, an unknown agent fails', () => {
  const root = tmp();
  write(root, 'package.json', '{}');
  execFileSync('node', [cli, 'init', '--framework', 'vue', '--no-install', '--agent', 'cursor', '--no-lint', '--to', root], { encoding: 'utf8' });
  assert.ok(existsSync(join(root, '.cursor/rules/kit-overview.mdc')));
  assert.equal(existsSync(join(root, '.cursor/rules/kit-forms.mdc')), false);

  const added = execFileSync('node', [cli, 'add', '--framework', 'vue', '--no-install', 'form/input-text', '--to', root], { encoding: 'utf8' });
  assert.match(added, /\+ \.cursor\/rules\/kit-forms\.mdc/);
  assert.deepEqual(readLock(root).agents, ['cursor']);

  assert.throws(() => execFileSync('node', [cli, 'init', '--framework', 'vue', '--no-install', '--agent', 'vim', '--to', root], { stdio: 'pipe' }), /Unknown agent "vim"/);
});

test('the real kit config: every rule exists in the starter, and only the overview applies everywhere', () => {
  const spec = describeAgents(config.agents, resolve(home, config.source, '..'));
  assert.equal(spec.rules.length, Object.keys(config.agents.rules).length);
  assert.deepEqual(spec.rules.filter((rule) => !rule.paths.length).map((rule) => rule.name), ['overview']);
  for (const rule of spec.rules) assert.ok(rule.title, `${rule.file} has a # title`);
});
