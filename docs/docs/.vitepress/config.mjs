import { readFileSync } from 'node:fs';
import { defineConfig } from 'vitepress';

const generated = JSON.parse(readFileSync(new URL('../reference/generated/sidebar.json', import.meta.url), 'utf8'));

export default defineConfig({
  title: 'Starter Kit',
  description: 'Shared Vue building blocks you copy into your project, configure once and own.',
  cleanUrls: true,
  themeConfig: {
    search: { provider: 'local' },
    nav: [
      { text: 'Guide', link: '/guide/introduction' },
      { text: 'Configure', link: '/configure/overview' },
      { text: 'CLI', link: '/reference/cli' },
      { text: 'Reference', link: '/reference/generated/' },
      { text: 'Maintainers', link: '/maintainers/repo-map' },
    ],
    sidebar: [
      {
        text: 'Getting started',
        items: [
          { text: 'Introduction', link: '/guide/introduction' },
          { text: 'How it works', link: '/guide/how-it-works' },
          { text: 'Quick start', link: '/guide/quick-start' },
          { text: 'Project setup', link: '/guide/project-setup' },
          { text: 'The core package', link: '/guide/the-core-package' },
        ],
      },
      {
        text: 'Configure once',
        items: [
          { text: 'Overview', link: '/configure/overview' },
          { text: 'Tables and your backend', link: '/configure/tables' },
          { text: 'Uploads', link: '/configure/uploads' },
          { text: 'API errors', link: '/configure/errors' },
          { text: 'Formatting', link: '/configure/formatting' },
          { text: 'Validation messages', link: '/configure/validation' },
          { text: 'Toasts and notifications', link: '/configure/toasts' },
          { text: 'Permissions', link: '/configure/permissions' },
        ],
      },
      {
        text: 'Guides',
        items: [
          { text: 'Make it yours', link: '/guides/customizing' },
          { text: 'Update and prune', link: '/guides/updating' },
        ],
      },
      {
        text: 'Reference',
        items: [
          { text: 'CLI commands', link: '/reference/cli' },
          { text: 'Files the kit creates', link: '/reference/files' },
          { text: 'Items (generated)', collapsed: true, items: generated },
        ],
      },
      {
        text: 'For maintainers',
        items: [
          { text: 'Repository map', link: '/maintainers/repo-map' },
          { text: 'How the kit is built', link: '/maintainers/architecture' },
          { text: 'Publishing to npm', link: '/maintainers/publishing' },
        ],
      },
    ],
    outline: [2, 3],
    footer: { message: 'Starter Kit by Masarat', copyright: 'Maintained by Beshoy Morad, Head of Frontend' },
  },
});
