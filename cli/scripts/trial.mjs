// Installs every item into a scratch project and type-checks it with the source project's own
// compiler and strictness. The scratch project has none of the starter's app code, so this finds
// anything the kit needs but does not ship. Only errors caused by the declared app-bound files
// (the env and endpoints a project writes for itself) are ignored.
//   node scripts/trial.mjs [--keep]
import { mkdtempSync, mkdirSync, writeFileSync, symlinkSync, rmSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import config from '../kit.config.mjs';
import { applyInstall, planInstall } from '../lib/install.mjs';

const home = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const sourceRoot = resolve(home, config.source);
const sourceProject = dirname(sourceRoot);
const registry = JSON.parse(readFileSync(join(home, 'registry.json'), 'utf8'));
const keep = process.argv.includes('--keep');

const target = mkdtempSync(join(tmpdir(), 'kit-trial-'));
writeFileSync(join(target, 'package.json'), JSON.stringify({ name: 'trial', private: true, type: 'module', dependencies: {} }));
writeFileSync(
  join(target, 'tsconfig.json'),
  JSON.stringify({
    extends: '@vue/tsconfig/tsconfig.dom.json',
    compilerOptions: {
      types: ['vite/client'],
      paths: { '@/*': ['./src/*'] },
      strict: true,
      noUnusedLocals: true,
      noUnusedParameters: true,
      erasableSyntaxOnly: true,
      noFallthroughCasesInSwitch: true,
      noUncheckedIndexedAccess: true,
    },
    include: ['src/**/*.ts', 'src/**/*.vue'],
  })
);
symlinkSync(join(sourceProject, 'node_modules'), join(target, 'node_modules'));

const names = registry.items.map((i) => i.name);
const plan = planInstall({ registry, names, sourceRoot, targetRoot: target });
const result = applyInstall(plan, { sourceRoot, targetRoot: target });
console.log(`installed ${plan.items.length} items, ${result.written.length} files into ${target}`);

const tsc = join(sourceProject, 'node_modules', '.bin', 'vue-tsc');
const run = spawnSync(tsc, ['--noEmit', '-p', 'tsconfig.json'], { cwd: target, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });

const allowed = Object.values(config.appBound)
  .flatMap((entry) => entry.allow)
  .map((file) => `@/${file.replace(/\.ts$/, '')}`);
const errors = (run.stdout + run.stderr).split('\n').filter((line) => /error TS\d+/.test(line));
const unexpected = errors.filter((line) => !allowed.some((spec) => line.includes(`'${spec}'`)));

console.log(`type-check: ${errors.length} error(s), ${errors.length - unexpected.length} from app-bound files (expected)`);
for (const line of unexpected.slice(0, 40)) console.log(`  ${line}`);
if (unexpected.length > 40) console.log(`  ... and ${unexpected.length - 40} more`);

if (!keep) rmSync(target, { recursive: true, force: true });
else console.log(`kept: ${target}`);
process.exitCode = unexpected.length ? 1 : 0;
