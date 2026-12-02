// The commands that make a kit release from the starter: build writes, check only reads.
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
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
    usage: 'kit build [--source <starter src>]',
    summary: 'Regenerate registry.json, the bundled files/, the core package sources and the generated docs from the starter.',
    run(_, { config, descriptions, sourceRoot, paths }) {
      const { registry, kitFileCount } = buildFromConfig({ config, descriptions, sourceRoot });
      writeFileSync(paths.registry, JSON.stringify(registry, null, 2) + '\n');
      const types = Object.entries(registry.items.reduce((acc, i) => ({ ...acc, [i.type]: (acc[i.type] ?? 0) + 1 }), {}));
      console.log(`registry.json: ${registry.items.length} items from ${kitFileCount} files (${types.map(([t, n]) => `${t} ${n}`).join(', ')})`);
      const ranges = Object.entries(registry.packages).filter(([, version]) => !/^\d/.test(version));
      if (ranges.length) {
        console.log(`Warning: ${ranges.length} package(s) have no installed version in the starter, so projects get a range instead of the tested version (${ranges.map(([name]) => name).slice(0, 3).join(', ')}...). Run pnpm install in the starter, then build again.`);
      }

      console.log(`files/: ${writeBundle({ registry, sourceRoot, outDir: paths.bundle })} file(s)`);

      const problems = findProblems({ config, descriptions, sourceRoot });
      if (config.core?.dir && !problems.some((p) => p.startsWith('core:'))) {
        const dir = resolve(paths.home, config.core.dir);
        const core = writeCorePackage({ registry, sourceRoot, outDir: dir, version: config.core.version });
        console.log(`${registry.core.package}: ${core.items.length} items, ${core.files} files in ${dir} (then pnpm build there)`);
      }
      for (const [path, text] of renderDocs({ config, registry, sourceRoot, home: paths.home })) {
        writeFileSync(path, text);
        console.log(`docs: ${path}`);
      }
      printProblems(problems);
      if (problems.length) process.exitCode = 1;
    },
  },

  check: {
    usage: 'kit check [--source <starter src>]',
    summary: 'Fail when registry.json or the generated docs are stale, an item imports app code, core is not framework-free, or an item is undescribed.',
    run(_, { config, descriptions, sourceRoot, registry, paths }) {
      const problems = findProblems({ config, descriptions, sourceRoot, registry, home: paths.home });
      printProblems(problems);
      if (problems.length) throw new KitError('check failed');
    },
  },
};
