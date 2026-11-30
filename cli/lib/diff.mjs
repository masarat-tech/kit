// A unified diff of two texts, line by line, with no dependency. The kit's files are small (under
// 300 lines), so the plain longest-common-subsequence table is fast enough.

/** The edit script: `[' ', line]` kept, `['-', line]` only in `a`, `['+', line]` only in `b`. */
function editScript(a, b) {
  const table = Array.from({ length: a.length + 1 }, () => new Uint32Array(b.length + 1));
  for (let i = a.length - 1; i >= 0; i--) {
    for (let j = b.length - 1; j >= 0; j--) {
      table[i][j] = a[i] === b[j] ? table[i + 1][j + 1] + 1 : Math.max(table[i + 1][j], table[i][j + 1]);
    }
  }
  const out = [];
  let i = 0;
  let j = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) {
      out.push([' ', a[i]]);
      i++;
      j++;
    } else if (table[i + 1][j] >= table[i][j + 1]) out.push(['-', a[i++]]);
    else out.push(['+', b[j++]]);
  }
  while (i < a.length) out.push(['-', a[i++]]);
  while (j < b.length) out.push(['+', b[j++]]);
  return out;
}

const linesOf = (text) => {
  const lines = text.replace(/\r\n/g, '\n').split('\n');
  if (lines.at(-1) === '') lines.pop();
  return lines;
};

/** `--- from` / `+++ to` and `@@` hunks with `context` lines around each change. Empty when equal. */
export function unifiedDiff(before, after, { from = 'a', to = 'b', context = 3 } = {}) {
  const a = linesOf(before);
  const b = linesOf(after);
  const script = editScript(a, b);
  const changed = script.map((op, index) => (op[0] !== ' ' ? index : -1)).filter((index) => index >= 0);
  if (!changed.length) return '';

  // Group changes whose context overlaps into one hunk.
  const hunks = [];
  for (const index of changed) {
    const last = hunks.at(-1);
    if (last && index - last.end <= context * 2) last.end = index;
    else hunks.push({ start: index, end: index });
  }
  const out = [`--- ${from}`, `+++ ${to}`];
  for (const hunk of hunks) {
    const first = Math.max(0, hunk.start - context);
    const last = Math.min(script.length - 1, hunk.end + context);
    // Line numbers where the hunk starts in each text.
    const before = script.slice(0, first);
    const aStart = before.filter((op) => op[0] !== '+').length + 1;
    const bStart = before.filter((op) => op[0] !== '-').length + 1;
    const body = script.slice(first, last + 1);
    const aCount = body.filter((op) => op[0] !== '+').length;
    const bCount = body.filter((op) => op[0] !== '-').length;
    out.push(`@@ -${aStart},${aCount} +${bStart},${bCount} @@`, ...body.map(([mark, line]) => `${mark}${line}`));
  }
  return out.join('\n') + '\n';
}
