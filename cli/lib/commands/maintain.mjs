// The commands that make a kit release from the starters: build writes, check only reads.
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { writeBundle } from '../bundle.mjs';
import { writeCorePackage } from '../core.mjs';
import { KitError } from '../install.mjs';
import { buildFromConfig, findProblems, renderDocs } from '../maintain.mjs';

function printProblems(problems) {
  if (!problems.length) return console.log('No problems.');
  console.log(`${problems.length} problem(s):`);
  for (const problem of problems) console.log(`  ${problem}`);
}

export const maintainCommands = {
  build: {
    usage: 'kit build [--framework vue|react] [--source <starter src>]',
    summary: 'Regenerate each framework\'s registry, bundled files/, the core package sources and the generated docs from the starters.',
    run(_, { targets, paths }) {
      const built = targets.map((target) => {
        const { registry, kitFileCount } = buildFromConfig(target);
        mkdirSync(dirname(paths.registryOf(target.framework)), { recursive: true });
        writeFileSync(paths.registryOf(target.framework), JSON.stringify(registry, null, 2) + '\n');
        const types = Object.entries(registry.items.reduce((acc, i) => ({ ...acc, [i.type]: (acc[i.type] ?? 0) + 1 }), {}));
        console.log(`${target.framework}: ${registry.items.length} items from ${kitFileCount} files (${types.map(([t, n]) => `${t} ${n}`).join(', ')})`);
        const ranges = Object.entries(registry.packages).filter(([, version]) => !/^\d/.test(version));
        if (ranges.length) {
          console.log(`Warning: ${ranges.length} package(s) have no installed version in the ${target.framework} starter, so projects get a range instead of the tested version (${ranges.map(([name]) => name).slice(0, 3).join(', ')}...). Run pnpm install in the starter, then build again.`);
        }
        console.log(`  files/${target.framework}/: ${writeBundle({ registry, sourceRoot: target.sourceRoot, outDir: paths.bundleOf(target.framework) })} file(s)`);
        return { ...target, registry };
      });

      const problems = findProblems({ targets });
      // The core package comes from one starter (`core.from`); building it needs that one in the run.
      const from = built.find((target) => target.framework === target.config.core?.from);
      if (from?.config.core.dir && !problems.some((p) => p.includes('core:'))) {
        const dir = resolve(paths.home, from.config.core.dir);
        const core = writeCorePackage({ registry: from.registry, sourceRoot: from.sourceRoot, outDir: dir, version: from.config.core.version });
        console.log(`${from.registry.core.package}: ${core.items.length} items, ${core.files} files in ${dir} (then pnpm build there)`);
      }
      for (const [path, text] of renderDocs({ targets: built, home: paths.home })) {
        mkdirSync(dirname(path), { recursive: true });
        writeFileSync(path, text);
        console.log(`docs: ${path}`);
      }
      printProblems(problems);
      if (problems.length) process.exitCode = 1;
    },
  },

  check: {
    usage: 'kit check [--framework vue|react] [--source <starter src>]',
    summary: 'Fail when a registry or the generated docs are stale, an item imports app code, core is not framework-free or differs between the starters, or an item is undescribed.',
    run(_, { targets, registries, paths }) {
      const problems = findProblems({ targets, registries, home: paths.home });
      printProblems(problems);
      if (problems.length) throw new KitError('check failed');
    },
  },
};
