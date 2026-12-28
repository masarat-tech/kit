// What `kit build` and `kit check` share: the registry built from each starter with the kit's config,
// and the list of problems that must stop a release.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { buildRegistry } from './buildRegistry.mjs';
import { checkCore, checkCoreParity } from './core.mjs';
import { describeAgents } from './agents.mjs';
import { renderCatalog, renderCoreExports, withExports } from './docs.mjs';
import { FRAMEWORKS, descriptionsFor, resolveConfig, sourceOf } from './frameworks.mjs';
import { describeLint } from './lint.mjs';

/** The registry of one framework as its starter and the config give it. Writes nothing. */
export function buildFromConfig({ config, descriptions = {}, sourceRoot }) {
  const built = buildRegistry({
    sourceRoot,
    app: config.app,
    appBound: config.appBound,
    ambient: config.ambient,
    tooling: config.tooling,
    registries: config.registries,
    core: config.core,
    hooks: config.hooks,
    descriptions,
  });
  built.registry = { ...built.registry, framework: config.framework };
  // The lint files sit at the starter root, next to src/.
  const lint = describeLint(config.lint, join(sourceRoot, '..'));
  if (lint) built.registry.lint = lint;
  const agents = describeAgents(config.agents, join(sourceRoot, '..'));
  if (agents) built.registry.agents = agents;
  if (config.allowBuilds?.length) built.registry.allowBuilds = [...config.allowBuilds];
  if (config.setupNotes) built.registry.setupNotes = { ...config.setupNotes };
  return built;
}

/**
 * Every framework to maintain: its resolved config, descriptions and starter. `only` limits it to
 * one; `source` replaces that one's starter path (the CI checkout, for example).
 */
export function maintained({ rawConfig, descriptions, home, only = null, source = null }) {
  const names = only ? [only] : FRAMEWORKS;
  return names.map((framework) => ({
    framework,
    config: resolveConfig(rawConfig, framework),
    descriptions: descriptionsFor(descriptions, framework),
    sourceRoot: source ? resolve(source) : sourceOf(rawConfig, framework, home),
  }));
}

/**
 * A docs page is written once for both kits, with `[[vue:A|react:B]]` words and `<!--vue-->` /
 * `<!--react-->` blocks. A guide read outside the site (the MCP server, an editor) has no switch, so
 * it keeps both, labelled: `[Vue: A | React: B]` and a `Vue:` / `React:` line above each block.
 */
export function forReaders(text) {
  return text
    .replace(/\[\[vue:(.*?)\|react:(.*?)\]\]/g, (_, vue, react) => (vue === react ? vue : `[Vue: ${vue || '-'} | React: ${react || '-'}]`))
    .replace(/^<!--(vue|react)-->[ \t]*$/gm, (_, name) => `**${name === 'vue' ? 'Vue' : 'React'}:**`)
    .replace(/^<!--\/(vue|react)-->[ \t]*\n?/gm, '');
}

/** The generated docs (path -> text): CATALOG.<framework>.md next to the CLI, and the core README's export list. */
export function renderDocs({ targets, home }) {
  const docs = new Map();
  for (const { framework, registry } of targets) docs.set(join(home, `CATALOG.${framework}.md`), renderCatalog(registry) + '\n');
  // The core package is built from one starter; its README lists that starter's exports.
  const from = targets.find((t) => t.framework === t.config.core?.from);
  const readme = from?.config.core.dir ? join(resolve(home, from.config.core.dir), 'README.md') : null;
  if (readme && existsSync(readme)) docs.set(readme, withExports(readFileSync(readme, 'utf8'), renderCoreExports(from.registry, from.sourceRoot)));
  // The guides the MCP server serves: the docs site's pages about the kit itself, packed with the CLI.
  const guides = resolve(home, '../docs/docs');
  if (existsSync(guides)) for (const file of readdirSync(guides).filter((f) => f.endsWith('.md'))) docs.set(join(home, 'guides', file), forReaders(readFileSync(join(guides, file), 'utf8')));
  return docs;
}

/** The problems of one framework's kit; `registry` is its committed registry, when it is checked. */
function problemsOf({ framework, config, descriptions, sourceRoot }, registry) {
  const fresh = buildFromConfig({ config, descriptions, sourceRoot });
  const names = new Set(fresh.registry.items.map((item) => item.name));
  const tag = (problem) => `${framework}: ${problem}`;
  return {
    fresh,
    problems: [
      ...fresh.coupled.map((c) => `${c.name} imports app code: ${c.imports.join(', ')}`),
      ...checkCore(fresh.registry.items, fresh.registry.core).map((problem) => `core: ${problem}`),
      ...fresh.registry.items.filter((item) => !item.description).map((item) => `${item.name} has no description in descriptions.mjs`),
      ...Object.keys(descriptions).filter((name) => !names.has(name)).map((name) => `descriptions.mjs describes ${name}, which is not an item`),
      ...[...(fresh.registry.agents?.rules ?? []), ...(fresh.registry.agents?.skills ?? [])].flatMap((entry) =>
        entry.items.filter((need) => !need.startsWith('type:') && !names.has(need)).map((need) => `kit.config.mjs agents: ${entry.file ?? entry.dir} comes with ${need}, which is not an item`)
      ),
      ...(registry && JSON.stringify(registry) !== JSON.stringify(fresh.registry) ? [`registry/${framework}.json is out of date: run "kit build"`] : []),
    ].map(tag),
  };
}

/**
 * Everything that must be fixed before publishing, for every framework: unexpected app imports, a
 * core item that is not framework-free or differs between the starters, an item without a
 * description (or a description of an item that is gone), and, when `registries` is given, a
 * registry that no longer matches its starter or generated docs that are stale.
 */
export function findProblems({ targets, registries = null, home = null }) {
  const checked = targets.map((target) => ({ target, ...problemsOf(target, registries?.[target.framework] ?? null) }));
  const fresh = checked.map(({ target, fresh }) => ({ framework: target.framework, sourceRoot: target.sourceRoot, registry: fresh.registry, config: target.config }));
  // The package is built from `core.from`: compare the others with it.
  const from = fresh.find((entry) => entry.framework === entry.config.core?.from) ?? fresh[0];
  const parity = checkCoreParity([from, ...fresh.filter((entry) => entry !== from)]);
  const stale = home
    ? [...renderDocs({ targets: fresh, home })]
        .filter(([path, text]) => !existsSync(path) || readFileSync(path, 'utf8') !== text)
        .map(([path]) => `${path} is out of date: run "kit build"`)
    : [];
  return [...checked.flatMap((entry) => entry.problems), ...parity, ...stale];
}
