// Agent instructions: the kit rules and skills of the starter (`.claude/rules/kit/*.md`,
// `.claude/skills/*`), written into a project in the format of each agent it uses. A rule comes with
// the items it describes, so a project gets only the rules for what it installed.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join, posix } from 'node:path';

export const AGENTS = ['claude', 'cursor', 'codex', 'copilot'];
export const BLOCK_START = '<!-- kit:start (written by kit; edit outside this block) -->';
export const BLOCK_END = '<!-- kit:end -->';

/** `paths:` globs and the `# ` title of a rule, and its text without the frontmatter. */
export function parseRule(text) {
  const normal = text.replace(/\r\n/g, '\n');
  const front = /^---\n([\s\S]*?)\n---\n/.exec(normal);
  const paths = front ? [...front[1].matchAll(/^\s*-\s*["']?([^"'\n]+)["']?\s*$/gm)].map((m) => m[1]) : [];
  const body = (front ? normal.slice(front[0].length) : normal).replace(/^\n+/, '');
  const title = /^#\s+(.+)$/m.exec(body)?.[1].trim() ?? '';
  return { paths, body, title };
}

/** The `agents` part of registry.json, read from the starter. */
export function describeAgents(agents, starterRoot) {
  if (!agents) return null;
  const rules = Object.entries(agents.rules).map(([file, items]) => {
    if (!existsSync(join(starterRoot, file))) throw new Error(`The starter has no ${file} (kit.config.mjs agents)`);
    const { paths, title } = parseRule(readFileSync(join(starterRoot, file), 'utf8'));
    return { file, name: posix.basename(file, '.md'), title, paths, items };
  });
  const skills = Object.entries(agents.skills).map(([dir, items]) => {
    if (!existsSync(join(starterRoot, dir, 'SKILL.md'))) throw new Error(`The starter has no ${dir}/SKILL.md (kit.config.mjs agents)`);
    return { dir, name: posix.basename(dir), files: readdirSync(join(starterRoot, dir)).sort(), items };
  });
  return { rules, skills };
}

export const agentTemplateFiles = (agents) =>
  agents ? [...agents.rules.map((r) => r.file), ...agents.skills.flatMap((s) => s.files.map((f) => `${s.dir}/${f}`))] : [];

/** `[]` ships with every project; `type:component` with any component; else with any listed item. */
const wanted = (needs, installed) =>
  !needs.length || needs.some((need) => (need.startsWith('type:') ? installed.some((i) => i.type === need.slice(5)) : installed.some((i) => i.name === need)));

const globs = (rule) => (rule.paths.length ? rule.paths : null);

/** Each agent's file for a rule, from its body and globs. */
const RULE_FILES = {
  claude: (rule, text) => [`.claude/rules/kit/${rule.name}.md`, text],
  cursor: (rule, _, body) => [
    `.cursor/rules/kit-${rule.name}.mdc`,
    `---\ndescription: ${rule.title}\n${globs(rule) ? `globs: ${rule.paths.join(', ')}\nalwaysApply: false` : 'alwaysApply: true'}\n---\n\n${body}`,
  ],
  codex: (rule, text) => (rule.name === 'overview' ? null : [`.agents/rules/kit/${rule.name}.md`, text]),
  // Copilot also reads AGENTS.md: with Codex chosen, the overview is already there.
  copilot: (rule, _, body, agents) => (rule.name === 'overview' && agents.includes('codex') ? null : [`.github/instructions/kit-${rule.name}.instructions.md`, `---\napplyTo: "${(globs(rule) ?? ['**']).join(',')}"\n---\n\n${body}`]),
};

/** Where each agent reads skills. Cursor and Codex share `.agents/skills`. */
const SKILL_DIRS = { claude: '.claude/skills', cursor: '.agents/skills', codex: '.agents/skills', copilot: '.github/skills' };

/**
 * The files the chosen agents get for the installed items (path -> text), and the AGENTS.md block
 * for Codex, which has no path-scoped rules: it lists each rule with the globs it covers.
 */
export function renderAgentFiles({ spec, templateRoot, agents, installed, core = null }) {
  const files = new Map();
  // The starter's rules name core items by their `@/` path; a project imports them from the package.
  const viaPackage = (text) => {
    if (!core) return text;
    const names = [...core.items].sort((a, b) => b.length - a.length).map((name) => name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    return text.replace(new RegExp(`@/(${names.join('|')})(?![\\w-])`, 'g'), `${core.package}/$1`);
  };
  const rules = spec.rules.filter((rule) => wanted(rule.items, installed));
  const skills = spec.skills.filter((skill) => wanted(skill.items, installed));
  for (const agent of agents) {
    for (const rule of rules) {
      const text = viaPackage(readFileSync(join(templateRoot, rule.file), 'utf8').replace(/\r\n/g, '\n'));
      const out = RULE_FILES[agent](rule, text, parseRule(text).body, agents);
      if (out) files.set(out[0], out[1]);
    }
    for (const skill of skills) {
      for (const file of skill.files) files.set(`${SKILL_DIRS[agent]}/${skill.name}/${file}`, viaPackage(readFileSync(join(templateRoot, skill.dir, file), 'utf8')));
    }
  }

  let block = null;
  if (agents.includes('codex')) {
    const overview = rules.find((rule) => rule.name === 'overview');
    const scoped = rules.filter((rule) => rule !== overview);
    block = [
      overview ? parseRule(readFileSync(join(templateRoot, overview.file), 'utf8')).body.trim() : '# Kit overview',
      '',
      'Before you edit files matching a glob below, read that rule and follow it:',
      '',
      ...scoped.map((rule) => `- \`.agents/rules/kit/${rule.name}.md\` (${rule.title}): ${(globs(rule) ?? ['every file']).map((g) => `\`${g}\``).join(', ')}`),
      ...(skills.length ? ['', `Skills (${skills.map((s) => `\`${s.name}\``).join(', ')}) are in \`.agents/skills/\`: read the SKILL.md and follow it when the task matches.`] : []),
    ].join('\n');
  }
  return { files, block };
}
