// A registry file such as `components/form/index.ts` lists every component in one object
// (`Field.Text`, `Field.Select`, ...). A project that installed some of them needs the file with
// only those. This reads the source registry, keeps the entries whose files are installed, and
// merges them into the project's copy without touching what is already there.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, posix } from 'node:path';

// `import Name from './x'` (Vue) and `import { Name } from './x'` (React).
const IMPORT = /^import\s+(?:(\w+)|\{\s*(\w+)\s*\})\s+from\s+'(\.[^']+)';\s*$/;
const EXPORT_ALL = /^export\s+\*\s+from\s+'(\.[^']+)';\s*$/;
const ENTRY_START = /^ {2}(\w+):/;
const OBJECT_START = /^export const (\w+) = \{\s*$/;
const WORD = (name) => new RegExp(`\\b${name}\\b`);

/** Splits a source registry into its imports, export lines and the entries of its object. */
export function parseRegistry(text) {
  const lines = text.replace(/\r\n/g, '\n').split('\n');
  const imports = new Map();
  const exports = [];
  const entries = [];
  let objectName = null;

  let current = null;
  let inObject = false;
  for (const line of lines) {
    const object = OBJECT_START.exec(line);
    if (!inObject && object) {
      objectName = object[1];
      inObject = true;
      continue;
    }
    if (inObject) {
      if (/^};?\s*$/.test(line)) {
        inObject = false;
        current = null;
        continue;
      }
      const start = ENTRY_START.exec(line);
      if (start) {
        current = { key: start[1], lines: [line] };
        entries.push(current);
      } else if (current && line.trim() !== '' && !/^\s*\/\//.test(line)) {
        current.lines.push(line);
      }
      continue;
    }
    const imported = IMPORT.exec(line);
    if (imported) imports.set(imported[1] ?? imported[2], { line, spec: imported[3] });
    const exported = EXPORT_ALL.exec(line);
    if (exported) exports.push({ line, spec: exported[1] });
  }
  return { imports, exports, entries, objectName };
}

// A spec names a file without its extension (React) or with `.vue`; the file may be any of these.
const withExtensions = (path) => [path, `${path}.ts`, `${path}.tsx`, `${path}/index.ts`, `${path}/index.tsx`];

const filesOf = (entry, imports, dir) => {
  const text = entry.lines.join('\n');
  const specs = [...imports].filter(([name]) => WORD(name).test(text)).map(([, imp]) => imp.spec);
  for (const match of text.matchAll(/import\('(\.[^']+)'\)/g)) specs.push(match[1]);
  return specs.map((spec) => posix.normalize(posix.join(dir, spec)));
};

/** What the registry should contain for the files that are present. */
export function selectRegistry(text, file, present) {
  const dir = posix.dirname(file);
  const parsed = parseRegistry(text);
  const has = (path) => withExtensions(path).some((candidate) => present.has(candidate));

  const entries = parsed.entries.filter((entry) => filesOf(entry, parsed.imports, dir).every(has));
  const usedText = entries.map((entry) => entry.lines.join('\n')).join('\n');
  const imports = [...parsed.imports]
    .filter(([name]) => WORD(name).test(usedText))
    .map(([, imp]) => imp.line);
  if (/defineAsyncComponent/.test(usedText)) imports.unshift("import { defineAsyncComponent } from 'vue';");
  const exports = parsed.exports.filter((e) => has(posix.normalize(posix.join(dir, e.spec)))).map((e) => e.line);

  return { objectName: parsed.objectName, entries, imports, exports };
}

const render = ({ objectName, entries, imports, exports }, eol) =>
  [
    ...imports,
    '',
    ...exports,
    ...(exports.length ? [''] : []),
    `export const ${objectName} = {`,
    ...entries.flatMap((entry) => entry.lines),
    '};',
    '',
  ].join(eol);

/**
 * Creates the registry in the project, or adds what is missing to the project's copy. Returns the
 * names it added (empty when nothing was needed) and writes nothing on a dry run.
 */
export function syncRegistry({ sourceRoot, targetSrc, file, targetFile = file, present, dryRun = false }) {
  const selected = selectRegistry(readFileSync(join(sourceRoot, file), 'utf8'), file, present);
  if (!selected.objectName || (!selected.entries.length && !selected.exports.length)) return { added: [], created: false };

  const target = join(targetSrc, targetFile);
  if (!existsSync(target)) {
    if (!dryRun) {
      mkdirSync(dirname(target), { recursive: true });
      writeFileSync(target, render(selected, '\n'));
    }
    return { added: selected.entries.map((e) => e.key), created: true };
  }

  const existing = readFileSync(target, 'utf8');
  const eol = existing.includes('\r\n') ? '\r\n' : '\n';
  const lines = existing.replace(/\r\n/g, '\n').split('\n');
  const known = new Set(lines.map((l) => l.trim()));
  const start = lines.findIndex((l) => OBJECT_START.test(l));
  const close = start < 0 ? -1 : lines.findIndex((l, i) => i > start && /^};?\s*$/.test(l));
  if (close < 0) return { added: [], created: false, unmergeable: true };

  // `Key: Component`, and the shorthand `Key,` a project may have written.
  const hasKey = (key) => lines.slice(start, close).some((l) => new RegExp(`^ {2}${key}\\s*(:|,|$)`).test(l));
  const newEntries = selected.entries.filter((e) => !hasKey(e.key));
  const newImports = selected.imports.filter((l) => !known.has(l.trim()));
  const newExports = selected.exports.filter((l) => !known.has(l.trim()));
  if (!newEntries.length && !newImports.length && !newExports.length) return { added: [], created: false };

  // New entries go before the object's closing line; new imports after the file's last import and
  // new export lines after its last `export *`, both above the object.
  const insertAbove = (list, matches, extra, fallback = null) => {
    if (!extra.length) return list;
    const objectAt = list.findIndex((line) => OBJECT_START.test(line));
    const lastAbove = (re) => list.reduce((last, line, i) => (i < objectAt && re.test(line) ? i : last), -1);
    const own = lastAbove(matches);
    const at = own >= 0 ? own : fallback ? lastAbove(fallback) : -1;
    return at < 0 ? [...extra, ...list] : [...list.slice(0, at + 1), ...extra, ...list.slice(at + 1)];
  };
  let out = [...lines.slice(0, close), ...newEntries.flatMap((e) => e.lines), ...lines.slice(close)];
  out = insertAbove(out, /^import\s/, newImports);
  out = insertAbove(out, /^export\s+\*\s+from/, newExports, /^import\s/);
  if (!dryRun) writeFileSync(target, out.join(eol));
  return { added: newEntries.map((e) => e.key), created: false };
}

/**
 * Takes the entries of removed components out of the project's registry file (`Field.Text`...),
 * with the imports and export lines only they used. An entry you changed stays. Returns the keys
 * it removed.
 */
export function pruneRegistry({ sourceRoot, targetSrc, file, targetFile = file, removed, dryRun = false }) {
  const target = join(targetSrc, targetFile);
  if (!existsSync(target)) return { removed: [] };
  const dir = posix.dirname(file);
  const source = parseRegistry(readFileSync(join(sourceRoot, file), 'utf8'));
  const gone = (path) => withExtensions(path).some((candidate) => removed.has(candidate));

  const existing = readFileSync(target, 'utf8');
  const eol = existing.includes('\r\n') ? '\r\n' : '\n';
  let text = existing.replace(/\r\n/g, '\n');
  const keys = [];
  for (const entry of source.entries.filter((e) => filesOf(e, source.imports, dir).some(gone))) {
    const block = entry.lines.join('\n') + '\n';
    if (!text.includes(block)) continue;
    text = text.replace(block, '');
    keys.push(entry.key);
  }
  const body = (t) => t.split('\n').filter((line) => !IMPORT.test(line)).join('\n');
  for (const [name, imp] of source.imports) {
    if (text.includes(imp.line + '\n') && !WORD(name).test(body(text))) text = text.replace(imp.line + '\n', '');
  }
  if (!/defineAsyncComponent\(/.test(body(text))) text = text.replace("import { defineAsyncComponent } from 'vue';\n", '');
  for (const exp of source.exports.filter((e) => gone(posix.normalize(posix.join(dir, e.spec))))) text = text.replace(exp.line + '\n', '');
  if (!dryRun && text !== existing.replace(/\r\n/g, '\n')) writeFileSync(target, text.replace(/\n/g, eol));
  return { removed: keys };
}
