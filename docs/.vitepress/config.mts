import { readFileSync } from 'node:fs';
import { fileURLToPath, URL } from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vitepress';

// One sidebar entry per component page that exists; the list grows as pages are written.
const componentPages: [string, string][] = [
  ['Button', 'button'],
  ['Text field', 'input-text'],
];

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
  vite: {
    plugins: [tailwindcss()],
    resolve: { alias: { '@': fileURLToPath(new URL('./kit', import.meta.url)) } },
    ssr: { noExternal: ['reka-ui', 'vue-sonner'] },
  },
  themeConfig: {
    nav: [
      { text: 'Docs', link: '/docs/introduction' },
      { text: 'Components', link: '/components/button' },
      { text: 'npm', link: 'https://www.npmjs.com/package/@masarat-tech/kit' },
    ],
    sidebar: [
      {
        text: 'Getting started',
        items: [
          { text: 'Introduction', link: '/docs/introduction' },
          { text: 'Installation', link: '/docs/installation' },
          { text: 'Adding pieces', link: '/docs/adding' },
          { text: 'Updating', link: '/docs/updating' },
          { text: 'Removing', link: '/docs/removing' },
          { text: 'Theming and variants', link: '/docs/theming' },
          { text: 'AI agents', link: '/docs/agents' },
          { text: 'CLI reference', link: '/docs/cli' },
        ],
      },
      { text: 'Components', items: componentPages.map(([text, slug]) => ({ text, link: `/components/${slug}` })) },
    ],
    search: { provider: 'local' },
    outline: { level: [2, 3], label: 'On this page' },
  },
});
