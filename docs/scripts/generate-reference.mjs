// Writes the reference pages that come straight from the kit's registry, so they never drift:
// one page per kind of item, the tested package versions, and the core package contents.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const registry = JSON.parse(readFileSync(resolve(root, '../cli/registry.json'), 'utf8'));
const out = join(root, 'docs/reference/generated');
mkdirSync(out, { recursive: true });

const inCore = new Set(registry.core?.items ?? []);
const code = (text) => `\`${text}\``;
const list = (values) => (values.length ? values.map(code).join(', ') : 'none');

const KINDS = [
  ['component', 'Components', 'Vue components and their folders. They are design: you own them after `kit add`.'],
  ['composable', 'Composables', 'Vue bindings around the framework-free logic. Copied into your project.'],
  ['lib', 'Libraries', 'Ports and helpers: table, upload, yup, labels, errors, navigation, query client and more.'],
  ['util', 'Utilities', 'Formatters, toast port, API error reader and small helpers.'],
  ['tokens', 'Design tokens', 'The Tailwind v4 CSS tokens and theme files.'],
  ['types', 'Types', 'Shared TypeScript types.'],
  ['constants', 'Constants', 'Shared constants.'],
  ['ambient', 'Ambient typings', 'Global typings that other code relies on without importing them.'],
];

function itemBlock(item) {
  const lines = [`### ${code(item.name)}`, ''];
  if (inCore.has(item.name)) lines.push(`::: tip Ships in \`${registry.core.package}\`\nIn a project that depends on the core package this item is not copied; import it from \`${registry.core.package}/${item.name}\`.\n:::`, '');
  if (item.appBound) lines.push(`::: warning Edit this for your backend\n${item.appBoundReason}\n:::`, '');
  lines.push(`\`\`\`sh\nkit add ${item.name} --to .\n\`\`\``, '');
  lines.push(`- **Files (${item.files.length}):** ${list(item.files)}`);
  lines.push(`- **Needs these kit items:** ${list(item.registryDependencies)}`);
  lines.push(`- **npm packages:** ${list(item.dependencies)}`);
  lines.push('');
  return lines.join('\n');
}

const index = ['# Items', '', `The kit has **${registry.items.length} items**. Each page below is generated from \`registry.json\`.`, ''];
for (const [type, title, blurb] of KINDS) {
  const items = registry.items.filter((i) => i.type === type);
  if (!items.length) continue;
  writeFileSync(join(out, `${type}.md`), [`# ${title}`, '', blurb, '', `${items.length} item(s).`, '', ...items.map(itemBlock)].join('\n'));
  index.push(`- [${title}](./${type}) (${items.length}): ${blurb}`);
}
writeFileSync(join(out, 'index.md'), index.join('\n') + '\n');

const rows = Object.entries(registry.packages).map(([name, version]) => `| ${code(name)} | ${version} |`);
writeFileSync(
  join(out, 'packages.md'),
  ['# Tested package versions', '', 'The versions the starter had installed when the registry was last built. `kit add` prints them pinned, because a newer release of a UI library can break a component.', '', '| Package | Tested version |', '| --- | --- |', ...rows, ''].join('\n')
);

const coreItems = registry.items.filter((i) => inCore.has(i.name));
writeFileSync(
  join(out, 'core.md'),
  [
    `# ${registry.core?.package ?? 'core'} contents`,
    '',
    `${coreItems.length} items, framework-free. Import each one from its own path.`,
    '',
    '| Import path | Files | npm packages |',
    '| --- | --- | --- |',
    ...coreItems.map((i) => `| ${code(`${registry.core.package}/${i.name}`)} | ${i.files.length} | ${list(i.dependencies)} |`),
    '',
  ].join('\n')
);

writeFileSync(
  join(out, 'sidebar.json'),
  JSON.stringify(
    [
      { text: 'Overview', link: '/reference/generated/' },
      ...KINDS.filter(([type]) => registry.items.some((i) => i.type === type)).map(([type, title]) => ({ text: title, link: `/reference/generated/${type}` })),
      { text: 'Tested package versions', link: '/reference/generated/packages' },
      { text: 'Core package contents', link: '/reference/generated/core' },
    ],
    null,
    2
  )
);
console.log(`generated reference for ${registry.items.length} items`);
