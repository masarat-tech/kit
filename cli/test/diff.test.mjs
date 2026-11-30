import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { unifiedDiff } from '../lib/diff.mjs';

const lines = (n, edit = (i) => `line ${i}`) => Array.from({ length: n }, (_, i) => edit(i + 1)).join('\n') + '\n';

test('equal texts give no diff; CRLF does not count', () => {
  assert.equal(unifiedDiff('a\nb\n', 'a\r\nb\r\n'), '');
});

test('one hunk per area of change, with three lines of context and the right line numbers', () => {
  const before = lines(20);
  const after = lines(20, (i) => (i === 10 ? 'changed 10' : `line ${i}`));
  assert.equal(unifiedDiff(before, after, { from: 'x', to: 'y' }), ['--- x', '+++ y', '@@ -7,7 +7,7 @@', 'line 7', 'line 8', 'line 9', '-line 10', '+changed 10', 'line 11', 'line 12', 'line 13', ''].join('\n').replace(/^line/gm, ' line'));
});

test('the hunks match the system diff -u on the same texts', () => {
  const dir = mkdtempSync(join(tmpdir(), 'kit-diff-'));
  const before = lines(60);
  const after = lines(60, (i) => (i === 3 ? 'three' : i === 30 ? null : i === 31 ? 'line 31\nnew after 31' : `line ${i}`)).replace(/null\n/, '') + 'tail\n';
  writeFileSync(join(dir, 'a'), before);
  writeFileSync(join(dir, 'b'), after);
  const system = spawnSync('diff', ['-U3', join(dir, 'a'), join(dir, 'b')], { encoding: 'utf8' }).stdout;
  const hunks = (text) => text.slice(text.indexOf('@@'));
  assert.equal(hunks(unifiedDiff(before, after)), hunks(system));
});
