import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, URL } from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig, type Plugin } from 'vitepress';
import { copyPage, isSharedPage } from '../scripts/pages.mjs';

// The sidebar after "Getting started": one group per kind of piece, `[title, path]` per page.
const sections: [string, [string, string][]][] = [
  [
    'Forms',
    [
      ['Overview', '/forms/overview'],
      ['Validation rules', '/forms/validation'],
      ['Text field', '/components/input-text'],
      ['Password', '/components/input-password'],
      ['Number', '/components/input-number'],
      ['Textarea', '/components/textarea'],
      ['One-time code', '/components/input-otp'],
      ['Select', '/components/select'],
      ['Infinite-scroll select', '/components/infinite-scroll-select'],
      ['Checkbox', '/components/checkbox'],
      ['Checkbox group', '/components/checkbox-group'],
      ['Radio', '/components/radio'],
      ['Radio group', '/components/radio-group'],
      ['Switch', '/components/switch'],
      ['Slider', '/components/slider'],
      ['Emoji picker', '/components/emoji-picker'],
      ['Date picker', '/components/date-picker'],
      ['Phone', '/components/phone'],
      ['Tags', '/components/tags-input'],
      ['Colour', '/components/input-color'],
      ['Rich text editor', '/components/editor'],
      ['File upload', '/components/file-upload'],
      ['Image upload', '/components/image-upload'],
      ['Multi-step form', '/components/multi-step-form'],
    ],
  ],
  [
    'Data',
    [
      ['Data table', '/components/data-table'],
      ['Infinite scroll', '/components/infinite-scroll'],
      ['Charts', '/components/charts'],
    ],
  ],
  [
    'Overlays and feedback',
    [
      ['Confirm dialog', '/components/confirm-dialog'],
      ['Confirm switch', '/components/confirm-switch'],
      ['Form dialog', '/components/form-dialog'],
      ['Toast', '/components/toast'],
      ['Tooltip', '/components/tooltip'],
      ['Placeholders', '/components/placeholders'],
      ['Error boundary', '/components/error-boundary'],
    ],
  ],
  [
    'Display',
    [
      ['Button', '/components/button'],
      ['Card', '/components/card'],
      ['Accordion', '/components/accordion'],
      ['Tabs', '/components/tabs'],
      ['Status badge', '/components/status-badge'],
      ['Avatar', '/components/avatar'],
      ['Image', '/components/image'],
      ['Image viewer', '/components/image-viewer'],
      ['Icon', '/components/icon'],
      ['Copy text', '/components/copy-text'],
      ['Skeleton', '/components/skeleton'],
      ['Page wrapper', '/components/page-wrapper'],
    ],
  ],
  [
    'Primitives',
    [
      ['Dialog', '/components/dialog'],
      ['Dropdown menu', '/components/dropdown-menu'],
      ['Popover', '/components/popover'],
      ['Combobox', '/components/combobox'],
      ['Calendar', '/components/calendar'],
      ['Table', '/components/table'],
      ['Pagination', '/components/pagination'],
      ['Field primitives', '/components/field-primitives'],
    ],
  ],
  [
    'Composables',
    [
      ['useDataTable', '/composables/use-data-table'],
      ['useDataInfiniteScroll', '/composables/use-data-infinite-scroll'],
      ['useApiErrorState', '/composables/use-api-error-state'],
      ['useFormMedia', '/composables/use-form-media'],
      ['useDialog', '/composables/use-dialog'],
      ['useDarkTheme', '/composables/use-dark-theme'],
      ['useNetwork', '/composables/use-network'],
      ['useVirtualScroll', '/composables/use-virtual-scroll'],
    ],
  ],
  [
    'Setup and utilities',
    [
      ['Connecting your backend', '/lib/backend'],
      ['Uploads', '/lib/upload'],
      ['Formatting', '/utils/format'],
      ['API errors', '/utils/api-error'],
      ['Permissions', '/utils/permissions'],
      ['API routes', '/utils/route-builder'],
      ['Environment variables', '/utils/define-env'],
      ['Small helpers', '/utils/helpers'],
    ],
  ],
];

// Pages are written once for both kits. What differs (commands, imports, props, examples) sits in
// `<!--vue-->…<!--/vue-->` and `<!--react-->…<!--/react-->` blocks (markers alone on their lines, never
// nested); a page keeps the blocks of its own kit. The React copy of a page lives under react/.
const MARKER = /^<!--(\/?)(vue|react)-->\s*$/;
// A word or two that differs sits inline: [[vue:index.ts|react:variants.ts]].
const INLINE = /\[\[vue:(.*?)\|react:(.*?)\]\]/g;
const forFramework = (src: string, framework: 'vue' | 'react') => {
  let inside: string | undefined;
  return src
    .replace(INLINE, (_, vue, react) => (framework === 'react' ? react : vue))
    .split('\n')
    .filter((line) => {
      const marker = MARKER.exec(line.replace(/\r$/, ''));
      if (marker) {
        inside = marker[1] ? undefined : marker[2];
        return false;
      }
      return !inside || inside === framework;
    })
    .join('\n');
};

// `<Example name="button/Sizes" />` in a page: the live example and its source, highlighted at build.
// Rewritten before parsing, so the `<<<` include inside resolves like a hand-written one. The example
// is examples/<name>.vue or .tsx, by the kit the page is for.
const EXAMPLE = /^<Example name="([\w/-]+)"((?: \w+="[^"]*")*) \/>$/gm;
// `<Install item="ui/button" />`: the install box, with the files of that one item under "Manual".
const INSTALL = /^<Install item="([\w/-]+)" \/>$/gm;
// Items that ship in the kit-core package (never copied), from the registries `kit build` wrote.
const coreItems: Record<'vue' | 'react', Set<string>> = {
  vue: new Set<string>(JSON.parse(readFileSync(new URL('../../cli/registry/vue.json', import.meta.url), 'utf8')).core.items),
  react: new Set<string>(JSON.parse(readFileSync(new URL('../../cli/registry/react.json', import.meta.url), 'utf8')).core.items),
};
const expandExamples = (src: string, framework: 'vue' | 'react') =>
  forFramework(src, framework)
    .replace(EXAMPLE, (_, name, attrs) => {
      const extension = framework === 'react' ? 'tsx' : 'vue';
      // A kit's example that is not written yet shows as a note, and scripts/sync.mjs lists it.
      if (!existsSync(fileURLToPath(new URL(`../examples/${name}.${extension}`, import.meta.url)))) return `<p class="kit-missing">No ${framework} example yet: examples/${name}.${extension}</p>`;
      return `<Preview name="${name}" framework="${framework}"${attrs}>\n<template #code>\n\n<<< @/examples/${name}.${extension}\n\n</template>\n</Preview>`;
    })
    .replace(INSTALL, (_, name) => {
      // The React kit calls its composables `hooks/`.
      const item = framework === 'react' ? name.replace(/^composables\//, 'hooks/') : name;
      if (coreItems[framework].has(item)) return `<Install item="${item}" core />`;
      const files = readFileSync(new URL(`./generated/${framework === 'react' ? 'files-react' : 'files'}/${item.replace(/\//g, '__')}.md`, import.meta.url), 'utf8');
      return `<Install item="${item}">\n<template #manual>\n\n${files}\n\n</template>\n</Install>`;
    });

// Which kit a page is for: the React copy lives under react/. Its `@/` is the React kit; the Vue pages'
// and theme's is the Vue kit. (One alias cannot be both, so a plugin picks by who is importing.)
const kitRoot = fileURLToPath(new URL('./kit', import.meta.url));
const reactKitRoot = fileURLToPath(new URL('./react-project/src', import.meta.url));
const reactTheme = fileURLToPath(new URL('./theme/react', import.meta.url));
const examplesRoot = fileURLToPath(new URL('../examples', import.meta.url));
const isReactFile = (file: string) => file.startsWith(reactKitRoot) || file.startsWith(reactTheme) || (file.startsWith(examplesRoot) && file.endsWith('.tsx'));
// While the dev server runs, a change to a shared page refreshes its React copy (written at sync).
const reactCopies = (): Plugin => ({
  name: 'kit-react-copies',
  handleHotUpdate({ file }) {
    if (isSharedPage(file)) copyPage(file);
  },
});
const kitAlias = (): Plugin => ({
  name: 'kit-alias',
  enforce: 'pre',
  async resolveId(source, importer, options) {
    if (!source.startsWith('@/') || !importer) return null;
    const file = importer.split('?')[0];
    return this.resolve(join(isReactFile(file) ? reactKitRoot : kitRoot, source.slice(2)), importer, { ...options, skipSelf: true });
  },
});

// The pages every reader gets, whichever kit they use. `prefix` is '' for Vue and '/react' for React:
// the same pages, titles and order in both.
const guides: { text: string; name: string }[] = JSON.parse(readFileSync(new URL('./generated/guides.json', import.meta.url), 'utf8'));
const gettingStarted = (prefix: string) => ({
  text: 'Getting started',
  items: [
    ['Introduction', '/docs/introduction'],
    ['Overview', '/docs/overview'],
    ['Start a project', '/docs/start'],
    ['Architectures', '/docs/architectures'],
    ['Installation (from scratch)', '/docs/installation'],
    ['Adding pieces', '/docs/adding'],
    ['Updating', '/docs/updating'],
    ['Removing', '/docs/removing'],
    ['Theming and variants', '/docs/theming'],
    ['AI agents', '/docs/agents'],
    ['MCP server', '/docs/mcp'],
    ['CLI reference', '/docs/cli'],
    ['Maintaining the kit', '/docs/maintaining'],
  ].map(([text, link]) => ({ text, link: `${prefix}${link}` })),
});
const sidebarOf = (prefix: string) => [
  gettingStarted(prefix),
  ...sections.map(([text, pages]) => ({ text, collapsed: false, items: pages.map(([page, link]) => ({ text: page, link: `${prefix}${link}` })) })),
  { text: 'Guides', collapsed: true, items: guides.map(({ text, name }) => ({ text, link: `${prefix}/guides/${name}` })) },
];

const fonts: string[] = JSON.parse(readFileSync(new URL('./generated/fonts.json', import.meta.url), 'utf8'));

export default defineConfig({
  title: 'Masarat Kit',
  description: 'Vue and React components, hooks and helpers you copy into your project and own.',
  base: '/kit/',
  cleanUrls: true,
  lastUpdated: false,
  head: [
    ['link', { rel: 'icon', href: '/kit/favicon.svg' }],
    // The kit's web fonts, so previews use the same type as an app (written by scripts/sync.mjs).
    ['link', { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' }],
    ...fonts.map((href): [string, Record<string, string>] => ['link', { rel: 'stylesheet', href }]),
  ],
  markdown: {
    config(md) {
      md.core.ruler.before('normalize', 'kit-example', (state) => {
        const relativePath: string = state.env?.relativePath ?? '';
        state.src = expandExamples(state.src, relativePath.startsWith('react/') ? 'react' : 'vue');
      });
    },
  },
  vite: {
    plugins: [kitAlias(), reactCopies(), tailwindcss()],
    // The React kit's JSX (examples and the kit itself) is plain React, whatever the Vue tsconfig says.
    esbuild: { jsx: 'automatic' },
    ssr: { noExternal: ['reka-ui', 'vue-sonner'] },
  },
  themeConfig: {
    // The Vue | React switch sits before these (see theme/FrameworkSwitch.vue).
    nav: [{ text: 'npm', link: 'https://www.npmjs.com/package/@masarat-tech/kit' }],
    sidebar: { '/react/': sidebarOf('/react'), '/': sidebarOf('') },
    search: { provider: 'local' },
    outline: { level: [2, 3], label: 'On this page' },
  },
});
