import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, existsSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { gzipSync } from 'node:zlib';
import { extractTarball } from '../lib/tarball.mjs';
import { findTemplate, loadTemplates } from '../lib/templates.mjs';
import { archOf, freePort, kindOf, portOf, setPort, validateName } from '../lib/apps.mjs';
import { KitError } from '../lib/errors.mjs';

const cli = join(resolve(dirname(fileURLToPath(import.meta.url)), '..'), 'bin', 'kit.mjs');
const tmp = () => mkdtempSync(join(tmpdir(), 'kit-create-'));
const write = (root, file, text) => {
  mkdirSync(dirname(join(root, file)), { recursive: true });
  writeFileSync(join(root, file), text);
};
const kit = (args, options = {}) => spawnSync('node', [cli, ...args], { encoding: 'utf8', ...options });

/** One ustar entry by hand, so a hostile path can be tested. */
function tarEntry(path, body = '', type = '0') {
  const header = Buffer.alloc(512);
  header.write(path, 0);
  header.write('0000644\0', 100);
  header.write(`${Buffer.byteLength(body).toString(8).padStart(11, '0')}\0`, 124);
  header.write(type, 156);
  header.write('ustar\0', 257);
  header.fill(' ', 148, 156);
  const sum = [...header].reduce((a, b) => a + b, 0);
  header.write(`${sum.toString(8).padStart(6, '0')}\0 `, 148);
  const data = Buffer.alloc(Math.ceil(Buffer.byteLength(body) / 512) * 512);
  data.write(body);
  return Buffer.concat([header, data]);
}
const tgz = (...entries) => gzipSync(Buffer.concat([...entries, Buffer.alloc(1024)]));

test('every template names a known architecture and the nuxt and next ones are fixed to a framework', () => {
  const data = loadTemplates();
  assert.equal(new Set(data.templates.map((t) => t.id)).size, data.templates.length);
  assert.equal(findTemplate(data, { framework: 'vue', arch: 'nuxt' }).id, 'nuxt');
  assert.equal(findTemplate(data, { framework: 'react', arch: 'domain-driven' }).path, 'react-domain-driven');
  assert.throws(() => findTemplate(data, { framework: 'react', arch: 'nuxt' }), KitError);
  assert.throws(() => findTemplate(data, { framework: 'vue', arch: 'nope' }), /Unknown architecture/);
});

test('extractTarball drops the wrapper folder, keeps one sub folder and skips node_modules', () => {
  const dest = tmp();
  const gz = tgz(
    tarEntry('repo-main/', '', '5'),
    tarEntry('repo-main/app/package.json', '{}'),
    tarEntry('repo-main/app/node_modules/x.js', 'x'),
    tarEntry('repo-main/other/file.txt', 'no')
  );
  extractTarball(gz, dest, { only: 'app', skip: (name) => name === 'node_modules' });
  assert.equal(readFileSync(join(dest, 'package.json'), 'utf8'), '{}');
  assert.ok(!existsSync(join(dest, 'node_modules')));
  assert.ok(!existsSync(join(dest, 'other')));
  rmSync(dest, { recursive: true, force: true });
});

test('extractTarball refuses a path that leaves the destination and an empty result', () => {
  const dest = tmp();
  assert.throws(() => extractTarball(tgz(tarEntry('repo/../../evil.txt', 'x')), dest), /unsafe/);
  assert.ok(!existsSync(join(dest, '..', 'evil.txt')));
  assert.throws(() => extractTarball(tgz(tarEntry('repo/a.txt', 'x')), dest, { only: 'missing' }), /Nothing found/);
  rmSync(dest, { recursive: true, force: true });
});

/** A local checkout of the examples repo with one project. */
function examples() {
  const root = tmp();
  write(root, 'vue-domain-driven/package.json', JSON.stringify({ name: 'template', scripts: { dev: 'vite' } }));
  write(root, 'vue-domain-driven/src/main.ts', 'export {};\n');
  write(root, 'vue-domain-driven/node_modules/skip.js', 'x');
  return root;
}

test('kit create copies the template, names the package after the folder and refuses a full folder', () => {
  const source = examples();
  const work = tmp();
  const dest = join(work, 'My Shop');
  const result = kit(['create', dest, '--arch', 'domain-driven', '--framework', 'vue', '--source', source, '--no-install', '--no-git']);
  assert.equal(result.status, 0, result.stderr);
  assert.equal(JSON.parse(readFileSync(join(dest, 'package.json'), 'utf8')).name, 'my-shop');
  assert.ok(existsSync(join(dest, 'src/main.ts')));
  assert.ok(!existsSync(join(dest, 'node_modules')));
  const again = kit(['create', dest, '--arch', 'domain-driven', '--framework', 'vue', '--source', source, '--no-install']);
  assert.notEqual(again.status, 0);
  assert.match(again.stderr, /not empty/);
  rmSync(work, { recursive: true, force: true });
  rmSync(source, { recursive: true, force: true });
});

test('kit create without an architecture says which flag is missing when there is no terminal', () => {
  const work = tmp();
  const result = kit(['create', join(work, 'x'), '--no-install'], { input: '' });
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /--arch/);
  assert.ok(!existsSync(join(work, 'x')));
  rmSync(work, { recursive: true, force: true });
});

test('app helpers: names, aliases, ports', () => {
  assert.equal(validateName('@workspace/shop'), 'shop');
  assert.throws(() => validateName('core'), /reserved/);
  assert.throws(() => validateName('../x'), /Invalid/);
  assert.equal(archOf('nuxt'), 'website');
  assert.equal(archOf('ddd'), 'domain-driven');
  assert.throws(() => archOf('x'), /Unknown app architecture/);
  const pkg = { scripts: { dev: 'next dev --port 3005', start: 'next start -p 3005', build: 'next build' }, dependencies: { next: '1' } };
  assert.equal(portOf(pkg), 3005);
  setPort(pkg, 3010);
  assert.deepEqual([pkg.scripts.dev, pkg.scripts.start, pkg.scripts.build], ['next dev --port 3010', 'next start --port 3010', 'next build']);
  assert.equal(kindOf({ devDependencies: { nuxt: '1' } }), 'nuxt');
  assert.equal(freePort([{ port: 3000 }, { port: 3001 }]), 3002);
});

/** A monorepo with the three template apps. */
function monorepo() {
  const root = tmp();
  write(root, 'pnpm-workspace.yaml', 'packages:\n  - apps/*\n  - packages/*\n');
  write(root, 'turbo.json', '{}');
  write(root, 'package.json', JSON.stringify({ name: 'm', scripts: { dev: 'turbo run dev' } }));
  write(root, 'packages/core/package.json', '{"name":"@workspace/core"}');
  write(root, 'apps/base-template/package.json', JSON.stringify({ name: '@workspace/base-template', scripts: { dev: 'vite', build: 'vite build' }, dependencies: { vue: '3' } }));
  write(root, 'apps/base-template/.env', 'VITE_APP_TITLE=Base\n');
  write(root, 'apps/base-template/src/main.ts', 'export {};\n');
  write(root, 'apps/website/package.json', JSON.stringify({ name: '@workspace/website', scripts: { dev: 'nuxt dev --port 3005' }, dependencies: { nuxt: '4' } }));
  return root;
}

test('kit app add copies a template app, renames it, gives it a free port and adds root scripts; remove undoes it', () => {
  const root = monorepo();
  const added = kit(['app', 'add', 'shop', '--arch', 'base', '--no-install', '--to', root]);
  assert.equal(added.status, 0, added.stderr);
  const pkg = JSON.parse(readFileSync(join(root, 'apps/shop/package.json'), 'utf8'));
  assert.equal(pkg.name, '@workspace/shop');
  assert.equal(pkg.dependencies['@workspace/core'], 'workspace:*');
  assert.ok(!pkg.dependencies['@workspace/ui']);
  assert.match(pkg.scripts.dev, /vite --port 3000$/);
  assert.match(readFileSync(join(root, 'apps/shop/.env'), 'utf8'), /VITE_APP_TITLE=SHOP/);
  const rootPkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
  assert.equal(rootPkg.scripts['dev:shop'], 'pnpm --filter @workspace/shop dev');

  assert.match(kit(['app', 'list', '--to', root]).stdout, /shop/);
  assert.notEqual(kit(['app', 'add', 'shop', '--no-install', '--to', root]).status, 0);
  assert.notEqual(kit(['app', 'add', 'other', '--port', '3000', '--no-install', '--to', root]).status, 0);
  assert.notEqual(kit(['app', 'remove', 'base-template', '--no-install', '--to', root]).status, 0);

  const removed = kit(['app', 'remove', 'shop', '--no-install', '--to', root]);
  assert.equal(removed.status, 0, removed.stderr);
  assert.ok(!existsSync(join(root, 'apps/shop')));
  assert.ok(!('dev:shop' in JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')).scripts));
  rmSync(root, { recursive: true, force: true });
});

test('kit app outside a monorepo says how to start one', () => {
  const work = tmp();
  const result = kit(['app', 'list', '--to', work]);
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /kit create my-repo --arch monorepo/);
  rmSync(work, { recursive: true, force: true });
});

test('kit app add takes a missing template app from the examples checkout', () => {
  const root = monorepo();
  const source = tmp();
  write(source, 'vue-monorepo/apps/domain-driven/package.json', JSON.stringify({ name: '@workspace/domain-driven', scripts: { dev: 'vite' } }));
  write(source, 'vue-monorepo/apps/domain-driven/src/a.ts', '1');
  const result = kit(['app', 'add', 'crm', '--arch', 'ddd', '--source', source, '--no-install', '--to', root]);
  assert.equal(result.status, 0, result.stderr);
  assert.ok(existsSync(join(root, 'apps/crm/src/a.ts')));
  rmSync(root, { recursive: true, force: true });
  rmSync(source, { recursive: true, force: true });
});
