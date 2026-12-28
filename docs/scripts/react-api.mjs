// The React side of the props tables, read from the React starter's code (so they cannot drift), written
// to generated/api-react.json for <Props item="..." /> on the shared pages. The Vue side is read from
// the .vue files by sync.mjs with vue-component-meta. Run by sync.mjs.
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
    if (ts.isUnionTypeNode(node)) {
      // A union of prop shapes (single / multiple): every branch's members, none of them required.
      for (const branch of node.types) {
        const inner = resolveType(branch, sf, decls, seen);
        inner.members.forEach((member, key) => result.members.set(key, { ...(result.members.get(key) ?? member), required: false }));
        inner.also.forEach((note) => result.also.add(note));
      }
      return;
    }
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

/** Every type the kit declares, so a prop type can be followed into another item (`BaseFormFieldProps`). */
const everywhere = declarationsOf(registry.items.flatMap(codeFiles));

/** The `…Props` types an item exports: `[{ name, members, also }]`. */
function propsOf(item) {
  const own = declarationsOf(codeFiles(item));
  const decls = new Map([...everywhere, ...own]);
  const roots = [...own].filter(([name, d]) => d.exported && /Props$/.test(name));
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


/** The default each prop gets in the component's own destructuring: `function Button({ size = 'md' })`. */
function defaultsOf(item) {
  const defaults = new Map();
  for (const file of codeFiles(item).filter((f) => f.endsWith('.tsx'))) {
    const sf = parse(file);
    const visitParams = (parameters) => {
      const first = parameters[0];
      if (!first || !ts.isObjectBindingPattern(first.name)) return;
      for (const element of first.name.elements) {
        if (!element.initializer || !ts.isIdentifier(element.name)) continue;
        const key = (element.propertyName ?? element.name).getText(sf);
        if (!defaults.has(key)) defaults.set(key, oneLine(element.initializer.getText(sf), 40));
      }
    };
    const walk = (node) => {
      if (ts.isFunctionDeclaration(node) || ts.isArrowFunction(node) || ts.isFunctionExpression(node)) visitParams(node.parameters);
      ts.forEachChild(node, walk);
    };
    for (const node of sf?.statements ?? []) walk(node);
  }
  return defaults;
}

const api = {};
for (const item of registry.items) {
  if (item.type !== 'component') continue;
  const defaults = defaultsOf(item);
  const props = propsOf(item).map(({ name, members, also }) => ({
    name,
    members: members.map((m) => ({ name: m.name, type: m.type, required: m.required, default: defaults.get(m.name) ?? '', description: m.doc })),
    also,
  }));
  api[item.name] = { props };
}
mkdirSync(generated, { recursive: true });
writeFileSync(join(generated, 'api-react.json'), JSON.stringify(api));
console.log(`docs: ${Object.keys(api).length} React component APIs read`);
