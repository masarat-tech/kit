// Where the kit comes from and which files of that source are the app, not the kit.
// One kit, one source starter per framework. Edit this file when a starter's layout changes.
// Paths are relative to `src/` of the starter unless they say otherwise.

// Framework-free items ship as one npm package instead of copies. Both starters carry the same
// files for them (`kit check` fails when they drift), and the package is built from `from`.
const core = {
  package: '@masarat-tech/kit-core',
  from: 'vue',
  // Where `kit build` writes its sources (then `pnpm build` there), relative to this file.
  dir: '../core',
  version: '0.3.0',
  // Written into the generated package.json (the CLI's own package.json is edited by hand).
  meta: {
    author: 'Beshoy Morad',
    license: 'MIT',
    homepage: 'https://masarat-tech.github.io/kit/',
  },
  items: [
    'lib/queryState',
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
};

// What both frameworks share: the Tailwind plugins the styles need at build time, the lint scripts
// and the agent rules that do not depend on the UI library.
const tooling = ['@tailwindcss/vite', '@iconify/tailwind4', '@iconify-json/hugeicons', 'tw-animate-css'];
// `verify` runs the rest: lint, format check, types, build, audit and the trivy scan. Its steps skip
// themselves when the project lacks the script, so a project that only has `lint` still works.
const lintScripts = ['lint', 'lint:fix', 'format', 'format:check', 'audit:deps', 'scan', 'scan:secrets', 'verify'];

// Files that are app code in both starters: never shipped, and a shared item importing them is flagged.
const sharedApp = [
  '^(stores|router|modules|pages|layouts|plugins|middleware|locales|assets|tests)/',
  '^config/',
  // Docs pieces of the starter.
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
];

// Shared items that import app code on purpose. A project edits these for its own backend.
// Any other app import fails `kit build --check`.
const appBound = {
  'lib/api': {
    allow: ['config/env.ts'],
    why: 'the Axios client reads its base url from the app env',
  },
};

export default {
  core,

  frameworks: {
    vue: {
      label: 'Vue',
      source: '../../vue-starter-project/src',
      // Where the items of this type live in the starter, and what the catalog calls them.
      hooks: { dir: 'composables', type: 'composable' },

      // Lint and format setup `kit init` writes into a project: the starter's own files (paths from
      // the starter root), each with the packages it needs, and the package.json scripts that run
      // them. `hooks` is what `kit init --hooks` adds on top: pre-commit (lint-staged, types, secret scan)
      // and pre-push (verify, tests) hooks.
      lint: {
        files: {
          'eslint.config.ts': ['eslint', '@eslint/js', 'typescript-eslint', 'eslint-plugin-vue', 'eslint-config-prettier', 'globals', 'jiti'],
          '.prettierrc': ['prettier', 'prettier-plugin-tailwindcss'],
          '.prettierignore': [],
          'scripts/verify.mjs': [],
        },
        scripts: lintScripts,
        hooks: {
          files: { '.husky/pre-commit': ['husky', 'lint-staged'], '.husky/pre-push': ['husky'] },
          scripts: ['prepare'],
          // package.json keys copied as they are in the starter.
          keys: ['lint-staged'],
        },
      },

      // Agent instructions `kit init --agent` writes, from the starter's kit rules and skills (paths
      // from the starter root), each with the items that bring it: [] ships with every project,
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
          '.claude/rules/kit/api.md': ['utils/routeBuilder', 'utils/apiError', 'lib/queryClient', 'composables/useApiErrorState'],
          '.claude/rules/kit/formatting.md': ['utils/format'],
          '.claude/rules/kit/permissions.md': ['utils/permissions'],
        },
        skills: {
          '.claude/skills/verify': [],
        },
      },

      // Typings other code relies on without importing them (global types, library augmentations).
      // The installer adds them whenever it installs a component.
      ambient: [],

      // Dependencies whose install script a pnpm 11 project must approve, or `pnpm add` fails. The
      // kit adds them under `allowBuilds` in pnpm-workspace.yaml before it installs. vue-demi
      // (reka-ui -> @floating-ui/vue) only picks its Vue 3 build on postinstall; the starter approves it.
      allowBuilds: ['vue-demi'],

      // One-time setup a package needs in the app, printed by `add` when it first installs the package.
      setupNotes: {
        '@tanstack/vue-query':
          "Tables, infinite lists and uploads run on TanStack Query. In main.ts, before mount:\n    app.use(VueQueryPlugin, { queryClient: createQueryClient() })\n  with VueQueryPlugin from '@tanstack/vue-query' and createQueryClient from '@/lib/queryClient' (kit add lib/queryClient).",
      },

      // Packages the styles need at build time. Nothing imports them, so the import graph misses them.
      tooling,

      // Files that list components in one object (`Field.Text`, ...). The installer writes each one with
      // only the entries whose files are installed, and merges into an existing copy.
      registries: ['components/form/index.ts'],

      app: [
        ...sharedApp,
        '^(App\\.vue|main\\.ts|vite-env\\.d\\.ts)$',
        '^components/LanguageSwitcher\\.vue$',
        '^composables/(useAuthRedirect|useTableLabels)\\.ts$',
      ],
      appBound,
    },

    react: {
      label: 'React',
      source: '../../react-starter-project/src',
      hooks: { dir: 'hooks', type: 'hook' },

      lint: {
        files: {
          'eslint.config.ts': [
            'eslint',
            '@eslint/js',
            'typescript-eslint',
            'eslint-plugin-react-hooks',
            'eslint-plugin-react-refresh',
            'eslint-config-prettier',
            'globals',
            'jiti',
          ],
          '.prettierrc': ['prettier', 'prettier-plugin-tailwindcss'],
          '.prettierignore': [],
          'scripts/verify.mjs': [],
        },
        scripts: lintScripts,
        hooks: {
          files: { '.husky/pre-commit': ['husky', 'lint-staged'], '.husky/pre-push': ['husky'] },
          scripts: ['prepare'],
          keys: ['lint-staged'],
        },
      },

      agents: {
        rules: {
          '.claude/rules/kit/overview.md': [],
          '.claude/rules/kit/typescript.md': [],
          '.claude/rules/kit/security.md': [],
          '.claude/rules/kit/components.md': ['type:component'],
          '.claude/rules/kit/accessibility-and-ux.md': ['type:component'],
          '.claude/rules/kit/styling.md': ['css/index'],
          '.claude/rules/kit/forms.md': ['form/shared'],
          '.claude/rules/kit/uploads.md': ['form/file-upload', 'form/image-upload', 'hooks/useFormMedia'],
          '.claude/rules/kit/tables.md': ['lib/table', 'data-table'],
          '.claude/rules/kit/api.md': ['utils/routeBuilder', 'utils/apiError', 'lib/queryClient', 'hooks/useApiErrorState'],
          '.claude/rules/kit/formatting.md': ['utils/format'],
          '.claude/rules/kit/permissions.md': ['utils/permissions'],
        },
        skills: {
          '.claude/skills/verify': [],
        },
      },

      ambient: [],
      allowBuilds: [],

      setupNotes: {
        '@tanstack/react-query':
          "Tables, infinite lists and uploads run on TanStack Query. Wrap the app once, in main.tsx:\n    <QueryClientProvider client={createQueryClient()}><App /></QueryClientProvider>\n  with QueryClientProvider from '@tanstack/react-query' and createQueryClient from '@/lib/queryClient' (kit add lib/queryClient).",
      },

      tooling,
      registries: ['components/form/index.ts'],

      app: [
        ...sharedApp,
        '^(App\\.tsx|main\\.tsx|vite-env\\.d\\.ts)$',
        '^components/LanguageSwitcher\\.tsx$',
        '^hooks/useTableLabels\\.ts$',
      ],
      appBound,
    },
  },
};
