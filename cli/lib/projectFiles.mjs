// Files the kit writes outside src/: agent rules and skills, the AGENTS.md block, the lint config.
// kit.lock.json keeps a hash of each (`project`), so a later run tells the kit's copy from yours:
// an unedited copy is replaced or removed, an edited one is kept.
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { BLOCK_END, BLOCK_START, renderAgentFiles } from './agents.mjs';
import { lintTemplateFiles } from './lint.mjs';
import { hashText, readLock, writeLock } from './lock.mjs';

const normal = (text) => text.replace(/\r\n/g, '\n');
const step = (file, status, note) => ({ file, status, note });

/**
 * Makes the files of one `kind` match `wanted` (path -> text). Statuses: added, updated, removed,
 * done (already the kit's), manual (yours, kept).
 */
export function syncProjectFiles({ targetRoot, kind, wanted, dryRun = false }) {
  const lock = readLock(targetRoot);
  const steps = [];
  const write = (path, text) => {
    if (dryRun) return;
    mkdirSync(dirname(join(targetRoot, path)), { recursive: true });
    writeFileSync(join(targetRoot, path), text);
  };

  for (const [path, text] of wanted) {
    const abs = join(targetRoot, path);
    const current = existsSync(abs) ? readFileSync(abs, 'utf8') : null;
    if (current === null) {
      write(path, text);
      steps.push(step(path, 'added', 'written'));
    } else if (normal(current) === normal(text)) {
      steps.push(step(path, 'done', 'up to date'));
    } else if (lock.project[path]?.hash === hashText(current)) {
      write(path, text);
      steps.push(step(path, 'updated', 'replaced with the new kit version'));
    } else {
      steps.push(step(path, 'manual', 'you changed it: kept'));
      continue;
    }
    lock.project[path] = { hash: hashText(text), kind };
  }

  for (const [path, entry] of Object.entries(lock.project)) {
    if (entry.kind !== kind || wanted.has(path) || path.includes('#')) continue;
    const abs = join(targetRoot, path);
    if (!existsSync(abs)) delete lock.project[path];
    else if (entry.hash === hashText(readFileSync(abs, 'utf8'))) {
      if (!dryRun) rmSync(abs);
      delete lock.project[path];
      steps.push(step(path, 'removed', 'no longer shipped'));
    } else steps.push(step(path, 'manual', 'no longer shipped, but you changed it: kept'));
  }
  if (!dryRun) writeLock(targetRoot, lock);
  return steps;
}

const BLOCK = new RegExp(`${BLOCK_START.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\n([\\s\\S]*?)\\n${BLOCK_END}`);

/**
 * Writes the kit's block into AGENTS.md (creating the file when there is none) between markers,
 * leaving the rest of the file alone. `text` null removes the block.
 */
export function syncAgentsBlock({ targetRoot, text, dryRun = false }) {
  const file = join(targetRoot, 'AGENTS.md');
  const key = 'AGENTS.md#kit';
  const lock = readLock(targetRoot);
  const original = existsSync(file) ? readFileSync(file, 'utf8') : null;
  const content = original === null ? '' : normal(original);
  const found = BLOCK.exec(content);
  const save = (next) => {
    if (dryRun) return;
    const eol = original?.includes('\r\n') ? '\r\n' : '\n';
    writeFileSync(file, next.replace(/\n/g, eol));
    if (text === null) delete lock.project[key];
    else lock.project[key] = { hash: hashText(text), kind: 'agents' };
    writeLock(targetRoot, lock);
  };

  if (text === null) {
    if (!found) return null;
    save(content.replace(found[0], '').replace(/\n{3,}/g, '\n\n'));
    return step('AGENTS.md', 'removed', 'kit block removed');
  }
  const block = `${BLOCK_START}\n${text}\n${BLOCK_END}`;
  if (!found) {
    save(content ? `${content.replace(/\n*$/, '\n\n')}${block}\n` : `${block}\n`);
    return step('AGENTS.md', 'added', original === null ? 'created with the kit block' : 'kit block added at the end');
  }
  if (found[1] === text) return step('AGENTS.md', 'done', 'kit block up to date');
  if (lock.project[key]?.hash !== hashText(found[1])) return step('AGENTS.md', 'manual', 'you changed the kit block: kept');
  save(content.replace(found[0], block));
  return step('AGENTS.md', 'updated', 'kit block replaced with the new kit version');
}

/**
 * The agent files for the agents in the lock and the items installed now. `add`, `update` and
 * `init --agent` call it, so a newly added item brings its rules and a dropped rule goes away.
 */
export function syncAgents({ targetRoot, registry, templateRoot, dryRun = false }) {
  const lock = readLock(targetRoot);
  if (!registry.agents || !lock.agents.length) return [];
  const installed = registry.items.filter((item) => item.files.some((file) => lock.files[file]) || lock.core?.includes(item.name));
  const { files, block } = renderAgentFiles({ spec: registry.agents, templateRoot, agents: lock.agents, installed, core: registry.core });
  const steps = syncProjectFiles({ targetRoot, kind: 'agents', wanted: files, dryRun });
  const blockStep = syncAgentsBlock({ targetRoot, text: block, dryRun });
  return blockStep ? [...steps, blockStep] : steps;
}

/** The lint files the kit wrote earlier, brought to this kit version (yours are kept). */
export function syncLint({ targetRoot, registry, templateRoot, dryRun = false }) {
  const lock = readLock(targetRoot);
  const tracked = Object.keys(lock.project).filter((path) => lock.project[path].kind === 'lint');
  const shipped = new Set(lintTemplateFiles(registry.lint));
  const wanted = new Map(tracked.filter((path) => shipped.has(path)).map((path) => [path, readFileSync(join(templateRoot, path), 'utf8')]));
  return tracked.length ? syncProjectFiles({ targetRoot, kind: 'lint', wanted, dryRun }) : [];
}
