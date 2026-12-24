import { readFileSync } from 'node:fs';
import { fileURLToPath, URL } from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vitepress';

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

// `<Example name="button/Sizes" />` in a page: the live example and its source, highlighted at build.
// Rewritten before parsing, so the `<<<` include inside resolves like a hand-written one.
const EXAMPLE = /^<Example name="([\w/-]+)"((?: \w+="[^"]*")*) \/>$/gm;
// `<Install item="ui/button" />`: the install box, with the files of that one item under "Manual".
const INSTALL = /^<Install item="([\w/-]+)" \/>$/gm;
// Items that ship in the kit-core package (never copied), from the registry `kit build` wrote.
const coreItems = new Set<string>(JSON.parse(readFileSync(new URL('../../cli/registry/vue.json', import.meta.url), 'utf8')).core.items);
const expandExamples = (src: string) =>
  src
    .replace(EXAMPLE, (_, name, attrs) => `<Preview name="${name}"${attrs}>\n<template #code>\n\n<<< @/examples/${name}.vue\n\n</template>\n</Preview>`)
    .replace(INSTALL, (_, item) => coreItems.has(item) ? `<Install item="${item}" core />` : `<Install item="${item}">\n<template #manual>\n\n${readFileSync(new URL(`./generated/files/${item.replace(/\//g, '__')}.md`, import.meta.url), 'utf8')}\n\n</template>\n</Install>`);

// The pages every reader gets, whichever kit they use.
const gettingStarted = {
  text: 'Getting started',
  items: [
    { text: 'Introduction', link: '/docs/introduction' },
    { text: 'Overview', link: '/docs/overview' },
    { text: 'Start a project', link: '/docs/start' },
    { text: 'Architectures', link: '/docs/architectures' },
    { text: 'Installation (from scratch)', link: '/docs/installation' },
    { text: 'Adding pieces', link: '/docs/adding' },
    { text: 'Updating', link: '/docs/updating' },
    { text: 'Removing', link: '/docs/removing' },
    { text: 'Theming and variants', link: '/docs/theming' },
    { text: 'AI agents', link: '/docs/agents' },
    { text: 'MCP server', link: '/docs/mcp' },
    { text: 'CLI reference', link: '/docs/cli' },
    { text: 'Maintaining the kit', link: '/docs/maintaining' },
  ],
};

const reactSidebar = JSON.parse(readFileSync(new URL('./generated/react-sidebar.json', import.meta.url), 'utf8'));
const fonts: string[] = JSON.parse(readFileSync(new URL('./generated/fonts.json', import.meta.url), 'utf8'));

export default defineConfig({
  title: 'Masarat Kit',
  description: 'Vue components, composables and helpers you copy into your project and own.',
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
        state.src = expandExamples(state.src);
      });
    },
  },
  vite: {
    plugins: [tailwindcss()],
    resolve: { alias: { '@': fileURLToPath(new URL('./kit', import.meta.url)) } },
    ssr: { noExternal: ['reka-ui', 'vue-sonner'] },
  },
  themeConfig: {
    nav: [
      { text: 'Docs', link: '/docs/introduction' },
      { text: 'Vue', link: '/forms/overview', activeMatch: '^/(forms|components|composables|lib|utils)/' },
      { text: 'React', link: '/react/', activeMatch: '^/react/' },
      { text: 'npm', link: 'https://www.npmjs.com/package/@masarat-tech/kit' },
    ],
    sidebar: {
      '/react/': [gettingStarted, ...reactSidebar],
      '/': [gettingStarted, ...sections.map(([text, pages]) => ({ text, collapsed: false, items: pages.map(([page, link]) => ({ text: page, link })) }))],
    },
    search: { provider: 'local' },
    outline: { level: [2, 3], label: 'On this page' },
  },
});
