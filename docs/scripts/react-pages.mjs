// The React pages of the docs, written from the React starter itself so they cannot drift: one page
// per kit item (what it is for, install, import, props or exports, the files it brings, its source)
// and one guide per agent rule (how to use the pieces). The Vue pages keep their live previews; React
// pages show the code only. Everything written is git-ignored (see docs/.gitignore). Run by sync.mjs.
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import ts from 'typescript';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const cliHome = resolve(root, '../cli');
const { default: rawConfig } = await import(pathToFileURL(join(cliHome, 'kit.config.mjs')).href);
const { sourceOf } = await import(pathToFileURL(join(cliHome, 'lib/frameworks.mjs')).href);
const { exportsOf } = await import(pathToFileURL(join(cliHome, 'lib/docs.mjs')).href);

const sourceRoot = sourceOf(rawConfig, 'react', cliHome);
const registry = JSON.parse(readFileSync(join(cliHome, 'registry/react.json'), 'utf8'));
const out = join(root, 'react');
const generated = join(root, '.vitepress/generated');
const core = new Set(registry.core?.items ?? []);
// Core items are imported from the package in a project, so the snippets say so.
const corePath = new RegExp(`@/(${[...core].sort((a, b) => b.length - a.length).map((name) => name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})(?![\\w-])`, 'g');
const viaPackage = (text) => text.replace(corePath, `${registry.core.package}/$1`);

const kebab = (name) => name.replace(/([a-z0-9])([A-Z])/g, '$1-$2').replace(/[/_\s]+/g, '-').toLowerCase();
const oneLine = (text, max = 140) => {
  const flat = text.replace(/\s+/g, ' ').trim();
  return flat.length > max ? `${flat.slice(0, max - 1)}…` : flat;
};
const cell = (text) => oneLine(text).replace(/\|/g, '\\|');

// ── reading the types ─────────────────────────────────────────────────────────────────────────
const parsed = new Map();
function parse(file) {
  if (!parsed.has(file)) {
    const path = join(sourceRoot, file);
    parsed.set(file, existsSync(path) ? ts.createSourceFile(file, readFileSync(path, 'utf8'), ts.ScriptTarget.Latest, true, file.endsWith('x') ? ts.ScriptKind.TSX : ts.ScriptKind.TS) : null);
  }
  return parsed.get(file);
}

const codeFiles = (item) => item.files.filter((file) => /\.tsx?$/.test(file));

/** Every interface and type alias the item's files declare, by name. */
function declarationsOf(files) {
  const found = new Map();
  for (const file of files) {
    const sf = parse(file);
    if (!sf) continue;
    for (const node of sf.statements) {
      if (ts.isInterfaceDeclaration(node) || ts.isTypeAliasDeclaration(node)) found.set(node.name.text, { node, sf, exported: Boolean(ts.getCombinedModifierFlags(node) & ts.ModifierFlags.Export) });
    }
  }
  return found;
}

/** The first paragraph of a doc comment (a list or a second paragraph is detail the source shows). */
const jsDocOf = (node) =>
  ts
    .getJSDocCommentsAndTags(node)
    .filter(ts.isJSDoc)
    .map((doc) => (typeof doc.comment === 'string' ? doc.comment : (doc.comment ?? []).map((part) => part.text).join('')))
    .join(' ')
    .split(/\n\s*\n|\n\s*[-*] /)[0]
    .replace(/\s+/g, ' ')
    .trim();

/**
 * The props a type declares: `{ members, also }`. Members come from type literals, interfaces and the
 * named types of the same item, followed through `&`, `extends`, Omit/Pick/Partial. What cannot be
 * followed (native element props, other items' types) goes to `also`.
 */
function resolveType(typeNode, sf, decls, seen = new Set()) {
  const result = { members: new Map(), also: new Set() };
  const merge = (other) => {
    other.members.forEach((member, name) => result.members.set(name, member));
    other.also.forEach((note) => result.also.add(note));
  };
  const addMembers = (members) => {
    for (const member of members) {
      if (!ts.isPropertySignature(member) && !ts.isMethodSignature(member)) continue;
      const name = member.name.getText(sf).replace(/^['"]|['"]$/g, '');
      const type = ts.isMethodSignature(member) ? `(${member.parameters.map((p) => p.getText(sf)).join(', ')}) => ${member.type?.getText(sf) ?? 'void'}` : (member.type?.getText(sf) ?? 'unknown');
      result.members.set(name, { name, type: oneLine(type), required: !member.questionToken, doc: jsDocOf(member) });
    }
  };
  const literalKeys = (node) => (node && ts.isLiteralTypeNode(node) ? [node.literal.text] : node && ts.isUnionTypeNode(node) ? node.types.flatMap((t) => literalKeys(t)) : []);

  const visit = (node) => {
    if (ts.isParenthesizedTypeNode(node)) return visit(node.type);
    if (ts.isTypeLiteralNode(node)) return addMembers(node.members);
    if (ts.isIntersectionTypeNode(node)) return node.types.forEach(visit);
    if (!ts.isTypeReferenceNode(node)) return result.also.add(oneLine(node.getText(sf), 60));
    reference(node.typeName.getText(sf), node.typeArguments ?? [], node);
  };
  const reference = (name, args, node) => {
    if (['Omit', 'Pick', 'Partial', 'Required'].includes(name) && args[0]) {
      const inner = resolveType(args[0], sf, decls, seen);
      const keys = literalKeys(args[1]);
      inner.members.forEach((member, key) => {
        if (name === 'Omit' && keys.includes(key)) return;
        if (name === 'Pick' && keys.length && !keys.includes(key)) return;
        result.members.set(key, name === 'Partial' ? { ...member, required: false } : member);
      });
      inner.also.forEach((note) => result.also.add(note));
      return;
    }
    if (name === 'ComponentProps' || name === 'ComponentPropsWithoutRef') return result.also.add(`the props of ${oneLine(args[0]?.getText(sf) ?? 'the element', 40)}`);
    const known = decls.get(name);
    if (known && !seen.has(name)) return merge(resolveDeclaration(known, decls, new Set([...seen, name])));
    result.also.add(oneLine(node.getText(sf), 60));
  };
  if (typeNode.kind === ts.SyntaxKind.InterfaceDeclaration) {
    // An interface: its bases, then its own members.
    for (const clause of typeNode.heritageClauses ?? []) for (const base of clause.types) reference(base.expression.getText(sf), base.typeArguments ?? [], base);
    addMembers(typeNode.members);
  } else visit(typeNode);
  return result;
}

function resolveDeclaration({ node, sf }, decls, seen) {
  return resolveType(ts.isTypeAliasDeclaration(node) ? node.type : node, sf, decls, seen);
}

/** The `…Props` types an item exports: `[{ name, members, also }]`. */
function propsOf(item) {
  const decls = declarationsOf(codeFiles(item));
  const roots = [...decls].filter(([name, d]) => d.exported && /Props$/.test(name));
  return roots.map(([name, declaration]) => {
    const { members, also } = resolveDeclaration(declaration, decls, new Set([name]));
    return { name, members: [...members.values()], also: [...also] };
  });
}

/** The functions and hooks an item exports, as `name(params): return` with their first doc line. */
function signaturesOf(item) {
  const found = [];
  for (const file of codeFiles(item).filter((f) => !f.endsWith('/index.ts') && !/types?\.ts$/.test(f))) {
    const sf = parse(file);
    for (const node of sf?.statements ?? []) {
      const exported = Boolean(ts.canHaveModifiers(node) && ts.getModifiers(node)?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword));
      if (!exported) continue;
      if (ts.isFunctionDeclaration(node) && node.name) {
        const returns = node.type ? `: ${oneLine(node.type.getText(sf), 80)}` : '';
        found.push({ text: oneLine(`${node.name.text}(${node.parameters.map((p) => p.getText(sf)).join(', ')})${returns}`, 200), doc: jsDocOf(node) });
      } else if (ts.isVariableStatement(node)) {
        for (const declaration of node.declarationList.declarations) {
          const init = declaration.initializer;
          if (init && (ts.isArrowFunction(init) || ts.isFunctionExpression(init)) && ts.isIdentifier(declaration.name)) {
            const returns = init.type ? `: ${oneLine(init.type.getText(sf), 80)}` : '';
            found.push({ text: oneLine(`${declaration.name.text}(${init.parameters.map((p) => p.getText(sf)).join(', ')})${returns}`, 200), doc: jsDocOf(node) });
          }
        }
      }
    }
  }
  return found;
}

// ── writing the pages ─────────────────────────────────────────────────────────────────────────
const entryOf = (item) => item.files.find((file) => /\/index\.tsx?$/.test(file)) ?? item.files[0];
const importPath = (item) => {
  const barrel = item.barrels[0];
  const file = barrel ?? entryOf(item);
  return `@/${file.replace(/\.tsx?$/, '').replace(/\/index$/, '')}`;
};

function groupOf(item) {
  if (item.type === 'hook') return 'Hooks';
  if (item.type === 'component') return item.name.startsWith('form/') ? 'Forms' : item.name.startsWith('ui/') ? 'Primitives' : 'Components';
  if (item.type === 'util' || item.type === 'lib') return 'Utilities and libraries';
  return 'Styles, types and constants';
}
const dirOf = { Hooks: 'hooks', Forms: 'components', Primitives: 'components', Components: 'components', 'Utilities and libraries': 'utils', 'Styles, types and constants': 'other' };
// hooks/ and utils/ say nothing the folder does not: use-data-table, not hooks-use-data-table.
const linkOf = (item) => `/react/${dirOf[groupOf(item)]}/${kebab(item.name.replace(/^(hooks|utils)\//, ''))}`;
const titleOf = (item) => item.name;

const managers = [
  ['pnpm', 'pnpm dlx @masarat-tech/kit'],
  ['npm', 'npx @masarat-tech/kit'],
  ['yarn', 'yarn dlx @masarat-tech/kit'],
  ['bun', 'bunx @masarat-tech/kit'],
];

function pageOf(item) {
  const lines = [`---\ntitle: ${titleOf(item)}\n---`, '', `# ${titleOf(item)}`, '', item.description ?? '', ''];
  if (item.appBound) lines.push(`::: warning Edit for your backend\n${item.appBoundReason}.\n:::`, '');
  lines.push('## Installation', '', '::: code-group', '');
  for (const [label, command] of managers) lines.push(`\`\`\`sh [${label}]`, `${command} add ${item.name}`, '```', '');
  lines.push(':::', '', 'Copies the files into `src/`, adds what they need, and installs the packages.', '');
  if (core.has(item.name)) lines.push(`::: tip In the core package too\nA project that depends on \`${registry.core.package}\` gets this item from there instead of a copy.\n:::`, '');

  const exportsFound = { values: new Set(), types: new Set() };
  for (const file of codeFiles(item).filter((f) => !/\.(spec|test)\./.test(f))) {
    const found = exportsOf(sourceRoot, file);
    found.values.forEach((n) => exportsFound.values.add(n));
    found.types.forEach((n) => exportsFound.types.add(n));
  }
  if (item.type !== 'tokens' && (exportsFound.values.size || exportsFound.types.size)) {
    const names = [...exportsFound.values].sort();
    lines.push('## Import', '', '```ts');
    if (names.length) lines.push(`import { ${names.join(', ')} } from '${importPath(item)}';`);
    if (exportsFound.types.size) lines.push(`import type { ${[...exportsFound.types].sort().join(', ')} } from '${importPath(item)}';`);
    lines.push('```', '');
  }

  const props = item.type === 'component' ? propsOf(item) : [];
  for (const { name, members, also } of props) {
    lines.push(props.length > 1 ? `### ${name}` : '## Props', '');
    if (members.length) {
      lines.push('| Prop | Type | Required | What it does |', '| --- | --- | --- | --- |');
      for (const m of members) lines.push(`| \`${m.name}\` | \`${cell(m.type).replace(/`/g, "'")}\` | ${m.required ? 'yes' : ''} | ${cell(m.doc)} |`);
      lines.push('');
    }
    if (also.length) lines.push(`Also accepts: ${also.map((note) => `\`${note.replace(/`/g, "'")}\``).join(', ')}.`, '');
  }
  if (props.length > 1) lines.splice(lines.indexOf(`### ${props[0].name}`), 0, '## Props', '');

  const signatures = item.type === 'component' ? [] : signaturesOf(item);
  if (signatures.length) {
    lines.push('## Exports', '');
    for (const { text, doc } of signatures) lines.push(`- \`${text.replace(/`/g, "'")}\`${doc ? `: ${doc}` : ''}`);
    lines.push('');
  }

  lines.push('## What it brings', '');
  lines.push(item.registryDependencies.length ? `Other items: ${item.registryDependencies.map((d) => `[\`${d}\`](${linkOfName(d)})`).join(', ')}.` : 'No other items.', '');
  lines.push(item.dependencies.length ? `npm packages: ${item.dependencies.map((d) => `\`${d}\``).join(', ')}.` : 'No npm packages.', '');

  lines.push('## Source', '');
  for (const file of item.files) {
    const path = join(sourceRoot, file);
    if (!existsSync(path)) continue;
    const ext = file.split('.').pop();
    const body = readFileSync(path, 'utf8').replace(/\s+$/, '');
    // A longer fence than any inside the file, so the file cannot end the block early.
    const fence = '`'.repeat(Math.max(3, ...[...body.matchAll(/`{3,}/g)].map((m) => m[0].length + 1)));
    lines.push(`::: details src/${file}`, '', `${fence}${ext}`, body.replace(/\{\{/g, '{ {'), fence, '', ':::', '');
  }
  return `${lines.join('\n').replace(/\n{3,}/g, '\n\n').trimEnd()}\n`;
}

const byName = new Map(registry.items.map((item) => [item.name, item]));
function linkOfName(name) {
  const item = byName.get(name);
  return item ? linkOf(item) : '#';
}

// Only the generated folders: react/index.md is written by hand.
for (const dir of [...new Set(Object.values(dirOf)), 'guides']) rmSync(join(out, dir), { recursive: true, force: true });
const sidebarGroups = new Map();
for (const item of registry.items) {
  const link = linkOf(item);
  const file = join(root, `${link}.md`);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, viaPackage(pageOf(item)));
  const group = groupOf(item);
  sidebarGroups.set(group, [...(sidebarGroups.get(group) ?? []), { text: titleOf(item), link }]);
}

// ── guides: the agent rules say how each piece is used ──────────────────────────────────────────
const rulesDir = join(sourceRoot, '..', '.claude/rules/kit');
const guides = [];
if (existsSync(rulesDir)) {
  for (const file of readdirSync(rulesDir).filter((f) => f.endsWith('.md')).sort()) {
    const body = readFileSync(join(rulesDir, file), 'utf8').replace(/^---\n[\s\S]*?\n---\n/, '').trim();
    const title = /^#\s+(.+)$/m.exec(body)?.[1] ?? file;
    const name = file.slice(0, -3);
    mkdirSync(join(out, 'guides'), { recursive: true });
    writeFileSync(join(out, 'guides', `${name}.md`), viaPackage(`---\ntitle: ${title}\n---\n\n${body}\n`));
    guides.push({ text: title.replace(/^Kit /, ''), link: `/react/guides/${name}` });
  }
}

const order = ['Forms', 'Components', 'Primitives', 'Hooks', 'Utilities and libraries', 'Styles, types and constants'];
const sidebar = [
  { text: 'React', items: [{ text: 'Overview', link: '/react/' }] },
  ...(guides.length ? [{ text: 'How to use the pieces', collapsed: false, items: guides }] : []),
  ...order.filter((group) => sidebarGroups.has(group)).map((group) => ({ text: group, collapsed: true, items: sidebarGroups.get(group).sort((a, b) => a.text.localeCompare(b.text)) })),
];
mkdirSync(generated, { recursive: true });
writeFileSync(join(generated, 'react-sidebar.json'), JSON.stringify(sidebar));
console.log(`docs: ${registry.items.length} React item pages, ${guides.length} guides`);
