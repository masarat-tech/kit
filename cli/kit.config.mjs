// Where the kit comes from and which files of that source are the app, not the kit.
// Edit this file when the starter's layout changes. Paths are relative to `src/` of the source.

export default {
  // The starter that is the single source of truth.
  source: '../../vue-starter-project/src',

  // Framework-free items that can ship as one npm package instead of copies. A project that depends
  // on `package` gets them from it; the rest of the kit still arrives as copies. Rename it here.
  core: {
    package: '@masarat-tech/kit-core',
    // Where `kit build` writes its sources (then `pnpm build` there), relative to this file.
    dir: '../core',
    version: '0.2.0',
    // Written into the generated package.json (the CLI's own package.json is edited by hand).
    meta: {
      author: 'Beshoy Morad',
      license: 'MIT',
      homepage: 'https://github.com/masarat-tech/kit#readme',
      bugs: 'https://github.com/masarat-tech/kit/issues',
      repository: 'https://github.com/masarat-tech/kit.git',
    },
    items: [
      'lib/table',
      'lib/upload',
      'lib/yup',
      'utils/apiError',
      'utils/clipboard',
      'utils/countries',
      'utils/defineEnv',
      'utils/format',
      'utils/labels',
      'utils/media',
      'utils/openExternalLink',
      'utils/permissions',
      'utils/routeBuilder',
    ],
  },

  // Lint and format setup `kit init` writes into a project: the starter's own files (paths from the
  // starter root), each with the packages it needs, and the package.json scripts that run them.
  // `hooks` is what `kit init --hooks` adds on top: a pre-commit hook running lint-staged.
  lint: {
    files: {
      'eslint.config.ts': ['eslint', '@eslint/js', 'typescript-eslint', 'eslint-plugin-vue', 'eslint-config-prettier', 'globals', 'jiti'],
      '.prettierrc': ['prettier', 'prettier-plugin-tailwindcss'],
      '.prettierignore': [],
    },
    scripts: ['lint', 'lint:fix', 'format'],
    hooks: {
      files: { '.husky/pre-commit': ['husky', 'lint-staged'] },
      scripts: ['prepare'],
      // package.json keys copied as they are in the starter.
      keys: ['lint-staged'],
    },
  },

  // Agent instructions `kit init --agent` writes, from the starter's kit rules and skills (paths from
  // the starter root), each with the items that bring it: [] ships with every project,
  // 'type:component' with any component, else with any of the listed items.
  agents: {
    rules: {
      '.claude/rules/kit/overview.md': [],
      '.claude/rules/kit/typescript.md': [],
      '.claude/rules/kit/security.md': [],
      '.claude/rules/kit/components.md': ['type:component'],
      '.claude/rules/kit/accessibility-and-ux.md': ['type:component'],
      '.claude/rules/kit/styling.md': ['css/index'],
      '.claude/rules/kit/forms.md': ['form/shared'],
      '.claude/rules/kit/uploads.md': ['form/file-upload', 'form/image-upload', 'composables/useFormMedia'],
      '.claude/rules/kit/tables.md': ['lib/table', 'data-table'],
      '.claude/rules/kit/api.md': ['utils/routeBuilder', 'utils/apiError', 'lib/queryClient'],
      '.claude/rules/kit/formatting.md': ['utils/format'],
      '.claude/rules/kit/permissions.md': ['utils/permissions'],
    },
    skills: {
      '.claude/skills/verify': [],
    },
  },

  // Typings other code relies on without importing them (global types, library augmentations).
  // The installer adds them whenever it installs a component.
  ambient: ['types/global.d.ts'],

  // Dependencies whose install script a pnpm 11 project must approve, or `pnpm add` fails. The kit
  // passes them as `--allow-build` when it installs. vue-demi (reka-ui -> @floating-ui/vue) only
  // picks its Vue 3 build on postinstall; the starter approves it too.
  allowBuilds: ['vue-demi'],

  // One-time setup a package needs in the app, printed by `add` when it first installs the package.
  setupNotes: {
    '@tanstack/vue-query':
      "Tables, infinite lists and uploads run on TanStack Query. In main.ts, before mount:\n    app.use(VueQueryPlugin, { queryClient: createQueryClient() })\n  with VueQueryPlugin from '@tanstack/vue-query' and createQueryClient from '@/lib/queryClient' (kit add lib/queryClient).",
  },

  // Packages the styles need at build time. Nothing imports them, so the import graph misses them.
  tooling: ['@tailwindcss/vite', '@iconify/tailwind4', '@iconify-json/hugeicons', 'tw-animate-css'],

  // Files that list components in one object (`Field.Text`, ...). The installer writes each one with
  // only the entries whose files are installed, and merges into an existing copy.
  registries: ['components/form/index.ts'],

  // Files that are app code: never shipped, and a shared item importing them is flagged.
  app: [
    '^(stores|router|modules|pages|layouts|plugins|middleware|locales|assets|tests)/',
    '^(App\\.vue|main\\.ts|vite-env\\.d\\.ts)$',
    '^config/',
    '^components/LanguageSwitcher\\.vue$',
    // Docs and error-page pieces of the starter.
    '^components/(card|codeblock)/',
    // Reads the app's own src/assets folder.
    '^utils/getDynamicAssets\\.ts$',
    '^components/ui/sidebar/',
    '^lib/api/interceptors\\.ts$',
    '^lib/api/endpoints',
    // The starter's storage backend: presigned urls over its Axios client, and S3 file metadata.
    '^lib/api/(upload|extractUrlDetails)\\.ts$',
    // The starter's own query keys (users, corporates...): a registry each project writes.
    '^lib/queryKeys\\.ts$',
    '^composables/(useAuthRedirect|useTableLabels)\\.ts$',
  ],

  // Shared items that import app code on purpose. A project edits these for its own backend.
  // Any other app import fails `kit build --check`.
  appBound: {
    'lib/api': {
      allow: ['config/env.ts'],
      why: 'the Axios client reads its base url from the app env',
    },
  },
};
