// Installs every item into a scratch project and type-checks it with the source project's own
// compiler and strictness. The scratch project has none of the starter's app code, so this finds
// anything the kit needs but does not ship. Only errors caused by the declared app-bound files
// (the env and endpoints a project writes for itself) are ignored.
//   node scripts/trial.mjs [--framework vue|react] [--keep]
import { mkdtempSync, mkdirSync, writeFileSync, symlinkSync, rmSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import rawConfig from '../kit.config.mjs';
import { FRAMEWORKS, resolveConfig } from '../lib/frameworks.mjs';
import { applyInstall, planInstall } from '../lib/install.mjs';
import { LAYOUTS, placeFile, resolveLayout } from '../lib/layouts.mjs';

const home = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const keep = process.argv.includes('--keep');
const only = process.argv.find((arg) => arg.startsWith('--framework='))?.split('=')[1] ?? process.argv[process.argv.indexOf('--framework') + 1];
const frameworks = only && FRAMEWORKS.includes(only) ? [only] : FRAMEWORKS;

// What differs: the compiler that reads the components, the tsconfig and the files it includes.
const SETUP = {
  vue: {
    compiler: 'vue-tsc',
    tsconfig: { extends: '@vue/tsconfig/tsconfig.dom.json', compilerOptions: { types: ['vite/client'] }, include: ['src/**/*.ts', 'src/**/*.vue'] },
  },
  react: {
    compiler: 'tsc',
    tsconfig: {
      compilerOptions: {
        target: 'es2022',
        lib: ['ES2023', 'DOM', 'DOM.Iterable'],
        module: 'esnext',
        moduleResolution: 'bundler',
        jsx: 'react-jsx',
        types: ['vite/client'],
        skipLibCheck: true,
        allowImportingTsExtensions: true,
        resolveJsonModule: true,
        verbatimModuleSyntax: true,
        moduleDetection: 'force',
        isolatedModules: true,
        noEmit: true,
      },
      include: ['src/**/*.ts', 'src/**/*.tsx'],
    },
  },
};

function trial([framework, layoutName]) {
  const layout = resolveLayout(layoutName);
  const config = resolveConfig(rawConfig, framework);
  const sourceRoot = resolve(home, config.source);
  const sourceProject = dirname(sourceRoot);
  const registry = JSON.parse(readFileSync(join(home, 'registry', `${framework}.json`), 'utf8'));
  const setup = SETUP[framework];

  const target = mkdtempSync(join(tmpdir(), `kit-trial-${framework}-`));
  writeFileSync(join(target, 'package.json'), JSON.stringify({ name: 'trial', private: true, type: 'module', dependencies: {} }));
  writeFileSync(
    join(target, 'tsconfig.json'),
    JSON.stringify({
      ...setup.tsconfig,
      compilerOptions: {
        ...setup.tsconfig.compilerOptions,
        // kit-core is a package in real projects (the CLI never copies it); here it resolves to its sources.
        paths: { [`${layout.alias}*`]: ['./src/*'], '@masarat-tech/kit-core/*': [resolve(home, config.core.dir, 'src', '*')] },
        strict: true,
        noUnusedLocals: true,
        noUnusedParameters: true,
        erasableSyntaxOnly: true,
        noFallthroughCasesInSwitch: true,
        noUncheckedIndexedAccess: true,
      },
    })
  );
  symlinkSync(join(sourceProject, 'node_modules'), join(target, 'node_modules'));

  const names = registry.items.map((i) => i.name);
  const plan = planInstall({ registry, names, sourceRoot, targetRoot: target, layout: layoutName });
  const result = applyInstall(plan, { sourceRoot, targetRoot: target });
  console.log(`${framework}/${layoutName}: installed ${plan.items.length} items, ${result.written.length} files into ${target}`);

  const tsc = join(sourceProject, 'node_modules', '.bin', setup.compiler);
  const run = spawnSync(tsc, ['--noEmit', '-p', 'tsconfig.json'], { cwd: target, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });

  const allowed = Object.values(config.appBound)
    .flatMap((entry) => entry.allow)
    .map((file) => `${layout.alias}${placeFile(layout, file).replace(/\.ts$/, '')}`);
  const errors = (run.stdout + run.stderr).split('\n').filter((line) => /error TS\d+/.test(line));
  const unexpected = errors.filter((line) => !allowed.some((spec) => line.includes(`'${spec}'`)));

  console.log(`${framework}/${layoutName}: type-check: ${errors.length} error(s), ${errors.length - unexpected.length} from app-bound files (expected)`);
  for (const line of unexpected.slice(0, 40)) console.log(`  ${line}`);
  if (unexpected.length > 40) console.log(`  ... and ${unexpected.length - 40} more`);

  if (!keep) rmSync(target, { recursive: true, force: true });
  else console.log(`kept: ${target}`);
  return unexpected.length === 0;
}

const layouts = process.argv.find((arg) => arg.startsWith('--layout='))?.split('=')[1];
const runs = frameworks.flatMap((framework) => (layouts ? [layouts] : Object.keys(LAYOUTS)).map((name) => [framework, name]));
process.exitCode = runs.map(trial).every(Boolean) ? 0 : 1;
