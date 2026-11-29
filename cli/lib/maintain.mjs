// What `kit build` and `kit check` share: the registry built from the starter with the kit's config,
// and the list of problems that must stop a release.
import { existsSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { buildRegistry } from './buildRegistry.mjs';
import { checkCore } from './core.mjs';
import { describeAgents } from './agents.mjs';
import { renderCatalog, renderCoreExports, withExports } from './docs.mjs';
import { describeLint } from './lint.mjs';

/** The registry as the current starter and config give it. Writes nothing. */
export function buildFromConfig({ config, descriptions = {}, sourceRoot }) {
  const built = buildRegistry({
    sourceRoot,
    app: config.app,
    appBound: config.appBound,
    ambient: config.ambient,
    tooling: config.tooling,
    registries: config.registries,
    core: config.core,
    descriptions,
  });
  // The lint files sit at the starter root, next to src/.
  const lint = describeLint(config.lint, join(sourceRoot, '..'));
  if (lint) built.registry.lint = lint;
  const agents = describeAgents(config.agents, join(sourceRoot, '..'));
  if (agents) built.registry.agents = agents;
  if (config.allowBuilds?.length) built.registry.allowBuilds = [...config.allowBuilds];
  if (config.setupNotes) built.registry.setupNotes = { ...config.setupNotes };
  return built;
}

/** The generated docs (path -> text): CATALOG.md next to the CLI, and the core README's export list. */
export function renderDocs({ config, registry, sourceRoot, home }) {
  const docs = new Map([[join(home, 'CATALOG.md'), renderCatalog(registry) + '\n']]);
  const readme = config.core?.dir ? join(resolve(home, config.core.dir), 'README.md') : null;
  if (readme && existsSync(readme)) docs.set(readme, withExports(readFileSync(readme, 'utf8'), renderCoreExports(registry, sourceRoot)));
  return docs;
}

/**
 * Everything that must be fixed before publishing: unexpected app imports, a core item that is not
 * framework-free, an item without a description (or a description of an item that is gone), and,
 * when `registry` is given, a registry.json that no longer matches the starter.
 */
export function findProblems({ config, descriptions = {}, sourceRoot, registry = null, home = null }) {
  const fresh = buildFromConfig({ config, descriptions, sourceRoot });
  const names = new Set(fresh.registry.items.map((item) => item.name));
  return [
    ...fresh.coupled.map((c) => `${c.name} imports app code: ${c.imports.join(', ')}`),
    ...checkCore(fresh.registry.items, fresh.registry.core).map((problem) => `core: ${problem}`),
    ...fresh.registry.items.filter((item) => !item.description).map((item) => `${item.name} has no description in descriptions.mjs`),
    ...Object.keys(descriptions).filter((name) => !names.has(name)).map((name) => `descriptions.mjs describes ${name}, which is not an item`),
    ...[...(fresh.registry.agents?.rules ?? []), ...(fresh.registry.agents?.skills ?? [])].flatMap((entry) =>
      entry.items.filter((need) => !need.startsWith('type:') && !names.has(need)).map((need) => `kit.config.mjs agents: ${entry.file ?? entry.dir} comes with ${need}, which is not an item`)
    ),
    ...(registry && JSON.stringify(registry) !== JSON.stringify(fresh.registry) ? ['registry.json is out of date: run "kit build"'] : []),
    ...(home
      ? [...renderDocs({ config, registry: fresh.registry, sourceRoot, home })]
          .filter(([path, text]) => !existsSync(path) || readFileSync(path, 'utf8') !== text)
          .map(([path]) => `${path} is out of date: run "kit build"`)
      : []),
  ];
}
