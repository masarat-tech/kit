import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { buildRegistry } from '../lib/buildRegistry.mjs';
import { applyInstall, planInstall } from '../lib/install.mjs';
import { LOCK_FILE, findObsolete, hashText, pruneObsolete, readLock } from '../lib/lock.mjs';

const home = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const cli = join(home, 'bin', 'kit.mjs');

const tmp = () => mkdtempSync(join(tmpdir(), 'kit-prune-'));
const write = (root, file, text) => {
  mkdirSync(dirname(join(root, file)), { recursive: true });
  writeFileSync(join(root, file), text);
};
const read = (root, file) => readFileSync(join(root, file), 'utf8');

/** A source with two utils and a component, an installed project, then the source drops a util. */
function setup() {
  const source = tmp();
  write(source, 'utils/index.ts', 'export const cn = 1;\n');
  write(source, 'utils/old.ts', 'export const old = 1;\n');
  write(source, 'utils/newer.ts', 'export const newer = 1;\n');
  write(source, 'components/box/Box.vue', '<template><div /></template>\n');
  const target = tmp();
  write(target, 'package.json', '{}');

  const install = (registry, names) => {
    const plan = planInstall({ registry, names, sourceRoot: source, targetRoot: target });
    return applyInstall(plan, { sourceRoot: source, targetRoot: target });
  };
  const before = buildRegistry({ sourceRoot: source, app: [] }).registry;
  install(before, ['utils/old', 'utils/newer', 'box']);

  const shipped = (...names) => ({ items: before.items.filter((item) => names.includes(item.name)) });
  return { source, target, before, shipped };
}

test('lock: add records the installed files with a hash of each', () => {
  const { target } = setup();
  const lock = readLock(target);

  assert.deepEqual(Object.keys(lock.files).sort(), ['components/box/Box.vue', 'utils/newer.ts', 'utils/old.ts']);
  assert.equal(lock.files['utils/old.ts'], hashText('export const old = 1;\n'));
});

test('lock: a file you changed and kept keeps the hash of the copy the kit installed', () => {
  const { source, target, before } = setup();
  // you edited your copy, and the kit's own file moved on since
  write(target, 'src/utils/newer.ts', 'export const newer = 2; // mine\n');
  write(source, 'utils/newer.ts', 'export const newer = 3;\n');
  const plan = planInstall({ registry: before, names: ['utils/newer'], sourceRoot: source, targetRoot: target });
  const result = applyInstall(plan, { sourceRoot: source, targetRoot: target });

  assert.equal(result.skipped.length, 1);
  assert.equal(readLock(target).files['utils/newer.ts'], hashText('export const newer = 1;\n'));

  // with --overwrite the file is the kit's again, and the lock follows
  applyInstall(plan, { sourceRoot: source, targetRoot: target, overwrite: true });
  assert.equal(readLock(target).files['utils/newer.ts'], hashText('export const newer = 3;\n'));
});

test('lock: hashing ignores line endings', () => {
  assert.equal(hashText('a\r\nb\r\n'), hashText('a\nb\n'));
});

test('prune: finds what the registry no longer ships, split by what you did to it', () => {
  const { target, shipped } = setup();
  write(target, 'src/utils/newer.ts', 'export const newer = 2; // mine\n');
  // the kit now ships only the component: both utils are obsolete, one of them edited
  const found = findObsolete({ targetRoot: target, registry: shipped('box') });

  assert.deepEqual(found.removable, ['utils/old.ts']);
  assert.deepEqual(found.modified, ['utils/newer.ts']);
  assert.deepEqual(found.gone, []);
});

test('prune: nothing is obsolete while the kit still ships the file', () => {
  const { target, before } = setup();
  const found = findObsolete({ targetRoot: target, registry: before });

  assert.deepEqual([found.removable, found.modified, found.gone], [[], [], []]);
});

test('prune: removes unmodified obsolete files, keeps edited ones, forgets deleted ones', () => {
  const { target, shipped } = setup();
  write(target, 'src/utils/newer.ts', 'export const newer = 2; // mine\n');
  const registry = shipped('box', 'utils/index');
  // an obsolete file the user already deleted
  const lock = readLock(target);
  lock.files['utils/vanished.ts'] = hashText('x');
  write(target, LOCK_FILE, JSON.stringify(lock));

  const found = pruneObsolete({ targetRoot: target, registry });

  assert.deepEqual(found.removable, ['utils/old.ts']);
  assert.equal(existsSync(join(target, 'src/utils/old.ts')), false);
  assert.equal(read(target, 'src/utils/newer.ts'), 'export const newer = 2; // mine\n');
  assert.ok(existsSync(join(target, 'src/components/box/Box.vue')));
  const files = Object.keys(readLock(target).files);
  assert.ok(!files.includes('utils/old.ts'));
  assert.ok(!files.includes('utils/vanished.ts'));
  assert.ok(files.includes('utils/newer.ts'));
});

test('prune: a dry run changes nothing, and removing the last file removes its empty folders', () => {
  const { target, shipped } = setup();
  const registry = shipped('utils/old', 'utils/newer');

  const preview = pruneObsolete({ targetRoot: target, registry, dryRun: true });
  assert.deepEqual(preview.removable, ['components/box/Box.vue']);
  assert.ok(existsSync(join(target, 'src/components/box/Box.vue')));

  pruneObsolete({ targetRoot: target, registry });
  assert.equal(existsSync(join(target, 'src/components/box')), false);
  assert.ok(existsSync(join(target, 'src/utils/old.ts')), 'files the kit still ships stay');
  assert.ok(existsSync(join(target, 'src')), 'the source folder itself stays');
});

test('cli: add tells you about obsolete files, and update removes only the unmodified ones', () => {
  const target = tmp();
  write(target, 'package.json', '{"dependencies":{}}');
  execFileSync('node', [cli, 'add', '--framework', 'vue', '--no-install', 'utils/device', '--to', target], { encoding: 'utf8' });
  assert.ok(existsSync(join(target, LOCK_FILE)));

  // pretend an older kit version shipped two more files
  const lock = readLock(target);
  lock.files['utils/legacy/a.ts'] = hashText('export const a = 1;\n');
  lock.files['utils/legacy/b.ts'] = hashText('export const b = 1;\n');
  write(target, LOCK_FILE, JSON.stringify(lock));
  write(target, 'src/utils/legacy/a.ts', 'export const a = 1;\n');
  write(target, 'src/utils/legacy/b.ts', 'export const b = 2; // mine\n');

  const added = execFileSync('node', [cli, 'add', '--framework', 'vue', '--no-install', 'utils/device', '--to', target], { encoding: 'utf8' });
  assert.match(added, /no longer ships 2 file\(s\)/);

  const dry = execFileSync('node', [cli, 'update', '--framework', 'vue', '--no-install', '--to', target, '--dry-run'], { encoding: 'utf8' });
  assert.match(dry, /Would remove 1 file/);
  assert.ok(existsSync(join(target, 'src/utils/legacy/a.ts')));

  const done = execFileSync('node', [cli, 'update', '--framework', 'vue', '--no-install', '--to', target], { encoding: 'utf8' });
  assert.match(done, /Removed 1 file/);
  assert.match(done, /! src\/utils\/legacy\/b\.ts \(no longer shipped\)/);
  assert.equal(existsSync(join(target, 'src/utils/legacy/a.ts')), false);
  assert.equal(read(target, 'src/utils/legacy/b.ts'), 'export const b = 2; // mine\n');
  assert.ok(existsSync(join(target, 'src/utils/device.ts')), 'shipped files stay');
});

test('cli: update removes old unedited copies of core items and keeps edited ones', () => {
  const target = tmp();
  write(target, 'package.json', '{"dependencies":{}}');
  execFileSync('node', [cli, 'add', '--framework', 'vue', '--no-install', 'utils/device', '--to', target], { encoding: 'utf8' });
  const lock = readLock(target);
  lock.files['utils/labels.ts'] = hashText('export const labels = 1;\n');
  lock.files['utils/clipboard.ts'] = hashText('export const clip = 1;\n');
  write(target, LOCK_FILE, JSON.stringify(lock));
  write(target, 'src/utils/labels.ts', 'export const labels = 1;\n');
  write(target, 'src/utils/clipboard.ts', 'export const clip = 2; // mine\n');

  const done = execFileSync('node', [cli, 'update', '--framework', 'vue', '--no-install', '--to', target], { encoding: 'utf8' });
  assert.match(done, /- src\/utils\/labels\.ts/);
  assert.match(done, /! src\/utils\/clipboard\.ts \(now in @masarat-tech\/kit-core: delete your copy\)/);
  assert.equal(existsSync(join(target, 'src/utils/labels.ts')), false);
  assert.ok(existsSync(join(target, 'src/utils/clipboard.ts')));
});

test('cli: update without a lock explains why', () => {
  const target = tmp();
  write(target, 'package.json', '{}');

  assert.throws(
    () => execFileSync('node', [cli, 'update', '--framework', 'vue', '--no-install', '--to', target], { encoding: 'utf8', stdio: 'pipe' }),
    /kit\.lock\.json not found/
  );
});
