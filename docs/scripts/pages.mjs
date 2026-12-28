// The React half of the site is the Vue half, page for page: every page is written once, with the few
// parts that differ between the kits (commands, imports, props, examples) in `<!--vue-->` and
// `<!--react-->` blocks that the config filters per framework. So the React tree under react/ is a copy
// of the shared pages with its links moved under /react (git-ignored, written here), and the guides
// (how to use the pieces) are written for both kits from each starter's agent rules. Run by sync.mjs.
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const cliHome = resolve(root, '../cli');
const generated = join(root, '.vitepress/generated');
const { default: rawConfig } = await import(pathToFileURL(join(cliHome, 'kit.config.mjs')).href);
const { sourceOf } = await import(pathToFileURL(join(cliHome, 'lib/frameworks.mjs')).href);

// Folders of shared pages; the home page is index.md.
const folders = ['docs', 'components', 'composables', 'forms', 'lib', 'utils'];
const roots = [...folders, 'guides'];

// Links to /docs/…, /components/… become /react/docs/… in the React copy.
const reactLinks = (text) =>
  text
    .replace(new RegExp(`\\]\\(/(${roots.join('|')})(?=[/)#])`, 'g'), '](/react/$1')
    .replace(new RegExp(`(\\b(?:link|href):\\s*"?)/(${roots.join('|')})(?=[/)#"\\s]|$)`, 'gm'), '$1/react/$2');

const markdownFiles = (dir) => readdirSync(dir).flatMap((name) => (statSync(join(dir, name)).isDirectory() ? markdownFiles(join(dir, name)) : name.endsWith('.md') ? [join(dir, name)] : []));

/** Writes the React copy of one shared page (also run by the dev server when a page changes). */
export function copyPage(file) {
  const rel = relative(root, file);
  const target = join(root, 'react', rel === 'index.md' ? 'index.md' : rel);
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, reactLinks(readFileSync(file, 'utf8')));
}

/** Whether a file is a shared page (a copy is made of it). */
export const isSharedPage = (file) => {
  const rel = relative(root, file);
  return file.endsWith('.md') && !rel.startsWith('..') && (rel === 'index.md' || folders.some((folder) => rel.startsWith(`${folder}/`)));
};

// ── the guides: each starter's agent rules say how the pieces are used ─────────────────────────
const titleOf = (name, body) => {
  if (name === 'overview') return 'Using the kit';
  const heading = /^#\s+(.+)$/m.exec(body)?.[1] ?? name;
  const title = heading.replace(/^Kit /, '');
  return title.charAt(0).toUpperCase() + title.slice(1);
};
const guideOrder = ['overview', 'forms', 'tables', 'components', 'styling', 'formatting', 'permissions', 'api', 'uploads', 'accessibility-and-ux', 'security', 'typescript'];

function writeGuides(framework, outDir) {
  const registry = JSON.parse(readFileSync(join(cliHome, `registry/${framework}.json`), 'utf8'));
  const rulesDir = join(sourceOf(rawConfig, framework, cliHome), '..', '.claude/rules/kit');
  rmSync(outDir, { recursive: true, force: true });
  if (!existsSync(rulesDir)) return [];
  // Core items are imported from the package in a project, so the snippets say so.
  const core = (registry.core?.items ?? []).sort((a, b) => b.length - a.length).map((name) => name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const viaPackage = (text) => (core.length ? text.replace(new RegExp(`@/(${core.join('|')})(?![\\w-])`, 'g'), `${registry.core.package}/$1`) : text);
  mkdirSync(outDir, { recursive: true });
  const names = readdirSync(rulesDir).filter((file) => file.endsWith('.md')).map((file) => file.slice(0, -3));
  names.sort((a, b) => (guideOrder.indexOf(a) + 1 || 99) - (guideOrder.indexOf(b) + 1 || 99) || a.localeCompare(b));
  return names.map((name) => {
    const body = readFileSync(join(rulesDir, `${name}.md`), 'utf8').replace(/^---\n[\s\S]*?\n---\n/, '').replace(/^#\s+.+\n+/, '').trim();
    const title = titleOf(name, readFileSync(join(rulesDir, `${name}.md`), 'utf8'));
    // {{ }} is Vue's template syntax in a page; the rules use it in code samples.
    writeFileSync(join(outDir, `${name}.md`), viaPackage(`---\ntitle: ${title}\n---\n\n# ${title}\n\n${body.replace(/\{\{/g, '{ {')}\n`));
    return { text: title, name };
  });
}

export function writePages() {
  const vueGuides = writeGuides('vue', join(root, 'guides'));
  const reactGuides = writeGuides('react', join(root, 'react/guides'));
  mkdirSync(generated, { recursive: true });
  writeFileSync(join(generated, 'guides.json'), JSON.stringify(vueGuides.length ? vueGuides : reactGuides));

  // ── the React copy of every shared page ────────────────────────────────────────────────────────
  for (const entry of readdirSync(join(root, 'react'))) if (entry !== 'guides') rmSync(join(root, 'react', entry), { recursive: true, force: true });
  let pages = 0;
  for (const folder of folders) {
    for (const file of markdownFiles(join(root, folder))) {
      copyPage(file);
      pages += 1;
    }
  }
  copyPage(join(root, 'index.md'));
  console.log(`docs: ${pages + 1} pages copied for React, ${vueGuides.length + reactGuides.length} guides written`);
}
