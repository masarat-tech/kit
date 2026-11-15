// Builds KIT-REVIEW.md: everything the kit provides, laid out for a manual review.
import { readFileSync } from 'node:fs';
import { join, posix } from 'node:path';
import { barrelLines } from './install.mjs';

const stats = (sourceRoot, file) => {
  const text = readFileSync(join(sourceRoot, file), 'utf8').replace(/\r\n/g, '\n');
  const lines = text.split('\n');
  const code = lines.filter((l) => l.trim() && !/^\s*(\/\/|\/\*|\*|<!--)/.test(l));
  return {
    lines: lines.length,
    code: code.length,
    todo: (text.match(/\b(TODO|FIXME|HACK|XXX)\b/g) ?? []).length,
    disabled: (text.match(/eslint-disable/g) ?? []).length,
    any: (code.join('\n').match(/:\s*any\b|as any\b|<any>/g) ?? []).length,
    english: file.endsWith('.vue') ? (text.match(/>\s*[A-Z][a-z]+(?: [A-Za-z]+)+\s*</g) ?? []).length : 0,
  };
};

const flagsOf = (s) =>
  [
    s.code > 300 ? `${s.code} code lines (limit 300)` : '',
    s.todo ? `${s.todo} TODO/FIXME` : '',
    s.disabled ? `${s.disabled} eslint-disable` : '',
    s.any ? `${s.any} \`any\`` : '',
    s.english ? `${s.english} literal text node(s)` : '',
  ].filter(Boolean);

export function buildReview({ registry, sourceRoot, generated = new Date().toISOString().slice(0, 10) }) {
  const fileInfo = new Map();
  const owner = new Map();
  for (const item of registry.items) {
    for (const file of item.files) {
      fileInfo.set(file, stats(sourceRoot, file));
      owner.set(file, item.name);
    }
  }

  const totals = { files: fileInfo.size, lines: 0, code: 0 };
  fileInfo.forEach((s) => ((totals.lines += s.lines), (totals.code += s.code)));
  const byType = registry.items.reduce((acc, i) => ({ ...acc, [i.type]: (acc[i.type] ?? 0) + 1 }), {});

  const out = [];
  out.push('# Kit review', '');
  out.push(`Generated ${generated} from \`registry.json\` (source: \`${posix.normalize(sourceRoot.split('/').slice(-2).join('/'))}\`). Regenerate with \`node bin/kit.mjs review\`.`, '');
  out.push(
    `**${registry.items.length} items, ${totals.files} files, ${totals.lines.toLocaleString('en')} lines (${totals.code.toLocaleString('en')} code lines).** ` +
      Object.entries(byType)
        .map(([type, n]) => `${type} ${n}`)
        .join(', ') +
      '.',
    ''
  );
  out.push(
    'How to use: read the folder tree first (section 1), then go item by item (section 3) and write your edits in the Notes column or under the item. Section 2 lists what the tool already flags. `*` = starter binding (edit for your backend), `A` = ambient typings (installed with any component).',
    ''
  );

  // 1. folder tree
  out.push('## 1. Folder tree', '', 'Every file the kit can install, as it lands under `src/`. Numbers are lines. `[item]` is the unit it installs with.', '', '```text');
  const tree = new Map();
  for (const file of [...fileInfo.keys()].sort()) {
    let node = tree;
    const parts = file.split('/');
    parts.forEach((part, i) => {
      if (i === parts.length - 1) node.set(part, file);
      else node.set(part, node.get(part) instanceof Map ? node.get(part) : new Map()), (node = node.get(part));
    });
  }
  const countFiles = (node) => [...node.values()].reduce((n, v) => n + (v instanceof Map ? countFiles(v) : 1), 0);
  const draw = (node, prefix = '') => {
    const entries = [...node.entries()].sort(([a, av], [b, bv]) => {
      const ad = av instanceof Map, bd = bv instanceof Map;
      return ad === bd ? a.localeCompare(b) : ad ? -1 : 1;
    });
    entries.forEach(([name, value], i) => {
      const last = i === entries.length - 1;
      const branch = last ? '└── ' : '├── ';
      if (value instanceof Map) {
        out.push(`${prefix}${branch}${name}/  (${countFiles(value)})`);
        draw(value, prefix + (last ? '    ' : '│   '));
      } else {
        const s = fileInfo.get(value);
        const item = registry.items.find((it) => it.name === owner.get(value));
        const mark = item?.appBound ? ' *' : item?.ambient ? ' A' : '';
        out.push(`${prefix}${branch}${name}  ${s.lines}  [${owner.get(value)}]${mark}`);
      }
    });
  };
  draw(tree);
  out.push('```', '');

  // 1b. barrels the installer syncs
  const barrels = [...new Set(registry.items.flatMap((i) => i.barrels))].sort();
  const installed = new Set(fileInfo.keys());
  out.push('### Barrel files', '', 'Not copied as files: the installer adds only the lines for what a project installs. These are all the lines, if everything is installed.', '');
  for (const barrel of barrels) {
    const lines = barrelLines({ sourceRoot, barrel, installed });
    out.push(`\`${barrel}\` (${lines.length} lines)`, '', '```ts', ...lines.map((l) => l.trim()), '```', '');
  }

  // 2. flags
  const flagged = [...fileInfo.entries()].map(([file, s]) => [file, flagsOf(s)]).filter(([, f]) => f.length);
  out.push('## 2. Already flagged', '', flagged.length ? 'Found by a simple scan; a hint for where to look, not a verdict.' : 'Nothing flagged.', '');
  if (flagged.length) {
    out.push('| File | Flags |', '|---|---|');
    flagged.forEach(([file, f]) => out.push(`| \`${file}\` | ${f.join('; ')} |`));
    out.push('');
  }
  const bound = registry.items.filter((i) => i.appBound);
  if (bound.length) {
    out.push('Starter bindings (they import app code on purpose, and each project edits them):', '');
    bound.forEach((i) => out.push(`- \`${i.name}\`: ${i.appBoundReason}`));
    out.push('');
  }

  // 3. items
  out.push('## 3. Items', '');
  const types = [...new Set(registry.items.map((i) => i.type))];
  for (const type of types) {
    const items = registry.items.filter((i) => i.type === type);
    out.push(`### ${type} (${items.length})`, '');
    out.push('| Done | Item | Files | Lines | npm packages | Needs | Notes |', '|:--:|---|--:|--:|---|---|---|');
    for (const item of items) {
      const lines = item.files.reduce((n, f) => n + fileInfo.get(f).lines, 0);
      const mark = item.appBound ? ' *' : item.ambient ? ' A' : '';
      const needs = item.registryDependencies.map((d) => `\`${d}\``).join(', ') || '-';
      out.push(`| [ ] | \`${item.name}\`${mark} | ${item.files.length} | ${lines} | ${item.dependencies.join(', ') || '-'} | ${needs} |  |`);
    }
    out.push('');
  }

  // 4. files per item
  out.push('## 4. Files per item', '', 'Same items, with every file and its flags, for a closer pass.', '');
  for (const item of registry.items) {
    const mark = item.appBound ? ' *' : item.ambient ? ' A' : '';
    out.push(`<details><summary><code>${item.name}</code>${mark} · ${item.type} · ${item.files.length} file(s)</summary>`, '');
    for (const file of item.files) {
      const s = fileInfo.get(file);
      const f = flagsOf(s);
      out.push(`- [ ] \`${file}\` (${s.lines})${f.length ? ` — ${f.join('; ')}` : ''}`);
    }
    if (item.barrels.length) out.push(`- exports synced into \`${item.barrels.join('`, `')}\``);
    out.push('', '</details>', '');
  }

  return out.join('\n');
}
