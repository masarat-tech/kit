# @masarat-tech/kit

Copies the shared pieces of the Masarat starters into your project, for Vue 3 or React 19: form fields, tables, dialogs, formatters, yup rules, the upload pipeline and more. The files land in your `src/` and are yours from then on: read them, change them, keep them. The kit only tracks what it wrote, so a later version can update the files you did not touch.

It also sets up what those pieces expect (the `@/` alias, Tailwind, ESLint, Prettier) and writes rules for your AI coding agent, so it uses the pieces instead of writing new ones.

Plain Node 20+, no dependencies of its own. `add` and `init` install the packages the pieces need with your project's package manager (pnpm, npm, yarn or bun: from `packageManager` in package.json, else the lockfile), at the versions the kit was tested with. `--no-install` prints the commands instead.

## Quick start

In a Vite + TypeScript project: `pnpm create vite my-app --template vue-ts` or `--template react-ts`. The kit reads `package.json` to see which one you have (it remembers it in `kit.lock.json`); pass `--framework vue|react` to say it yourself.

```sh
npx @masarat-tech/kit add css/index form/input-text lib/yup data-table
npx @masarat-tech/kit init --agent claude      # alias, Tailwind, tsconfig paths, styles, ESLint, Prettier, agent rules
```

Add first: `init` then finds the stylesheet to import and writes the agent rules for what you added. Remove the template's own stylesheet import from the entry file (`./style.css` in `src/main.ts` for Vue, `./index.css` in `src/main.tsx` for React; init reminds you).

With pnpm 11 on Vue, the kit approves the one install script its packages need (`vue-demi`, through `reka-ui`) by adding `vue-demi: true` under `allowBuilds` in `pnpm-workspace.yaml`. Your own approvals there stay as they are (`pnpm add --allow-build` would replace them).

Then use them. Vue (forms use vee-validate, `pnpm add @vee-validate/yup` for the schema below):

```vue
<script setup lang="ts">
  import { useForm } from 'vee-validate';
  import { toTypedSchema } from '@vee-validate/yup';
  import * as yup from 'yup';
  import { Field } from '@/components/form';
  import { rules } from '@/lib/yup';

  const schema = yup.object({ email: rules.email() });
  const { handleSubmit } = useForm({ validationSchema: toTypedSchema(schema) });
  const submit = handleSubmit(async (values) => {
    await fetch('/api/subscribe', { method: 'POST', body: JSON.stringify(values) });
  });
</script>

<template>
  <form @submit="submit">
    <Field.Text name="email" label="Email" test-id="email" />
  </form>
</template>
```

React (forms use react-hook-form, `pnpm add @hookform/resolvers` for the schema below):

```tsx
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { Field } from '@/components/form';
import { Form } from '@/components/ui/form';
import { rules } from '@/lib/yup';

const schema = yup.object({ email: rules.email() });

export function Subscribe() {
  const form = useForm({ resolver: yupResolver(schema), defaultValues: { email: '' } });
  return (
    <Form form={form} onSubmit={(values) => fetch('/api/subscribe', { method: 'POST', body: JSON.stringify(values) })}>
      <Field.Text name="email" label="Email" testId="email" />
    </Form>
  );
}
```

The two kits have the same pieces under the same names, apart from the framework's own: Vue has `composables/`, React has `hooks/`. Every piece and what it is for: `kit list`, or `CATALOG.vue.md` / `CATALOG.react.md` in the package (`node_modules/@masarat-tech/kit/`).

## Commands

`--to <project>` defaults to the current folder. `--framework vue|react` picks the kit when the project does not say (no `react` or `vue` in `package.json`, nothing in `kit.lock.json` yet). `kit <command> --help` shows the options.

| Command | What it does |
| --- | --- |
| `kit init` | Prepares the project (Vue or React): `@/` alias and Tailwind in the Vite config, `paths` in tsconfig, the kit stylesheet in `main.ts`, ESLint and Prettier (and installs them). `--agent <names>` adds agent rules, `--hooks` git hooks (husky): `pre-commit` and `pre-push`, `--no-lint` skips ESLint and Prettier, `--no-install` prints the install command. |
| `kit add <item...>` | Copies the items and every item they need, and installs their packages. A file you changed is kept (`--overwrite` replaces it); `--dry-run` shows what would change; `--no-install` prints the install commands instead of running them. |
| `kit update` | Brings everything installed to this kit version: replaces the files you did not edit, adds new ones, removes the ones the kit dropped, lists the files you edited so you can merge by hand, and installs packages a new version needs. Lint and agent files too. `--dry-run` first. |
| `kit remove <item...>` | Takes items out: deletes their files you did not edit, removes their barrel lines and `Field` entries, keeps and lists the files you edited. Refuses an item another installed item needs. Lists the packages nothing uses any more (it does not uninstall them). |
| `kit diff [item...]` | Before updating: lists which installed files the kit changed, added or dropped, and which you edited. With an item, prints the changes as a diff. |
| `kit list [--type component]` | Every item of your framework's kit with a one-line description. |
| `kit info <item>` | One item: its files, packages and the items it brings. |
| `kit mcp` | Runs the kit as an MCP server (stdio) so an AI assistant can look up items, source, guides and rules. Read-only. Setup: the docs, "MCP server". |

### What init changes

Nothing is overwritten. For each step it either makes the change, says it is already done, or prints the snippet to add yourself.

- `vite.config.*`: the Tailwind plugin and the `@` alias. `tsconfig`: `"@/*": ["./src/*"]`. `src/main.ts` (Vue) or `src/main.tsx` (React): `import './css/index.css'` (after `kit add css/index`; remove the Vite template's `style.css` / `index.css` import).
- ESLint and Prettier: `eslint.config.ts`, `.prettierrc`, `.prettierignore` and the `lint`, `lint:fix`, `format` scripts. If you already have a config in any form (`.eslintrc.*`, a `prettier` key, a script of the same name), yours stays and init tells you where the kit's copy is to compare.
- `pnpm verify`: `scripts/verify.mjs` and the scripts `verify`, `format:check`, `audit:deps`, `scan` and `scan:secrets`. `verify` runs the Prettier check, ESLint, the `type-check` script, the build, `pnpm audit --audit-level high` and a trivy scan (HIGH and CRITICAL, vulnerabilities and secrets), then prints one line per step and exits 1 if any failed. It never rewrites files unless you pass `--fix`; `--fast` skips build, audit and scan, `--only lint,build` picks steps. A step is skipped, and listed as skipped, when its script does not exist, when trivy is not installed (`brew install trivy`) or when you are offline. A finding always fails. The agent rules tell the agent to run it before it reports a task done. It uses pnpm for now.
- With `--hooks`: `.husky/pre-commit` (lint-staged on the staged files, then `type-check` and a trivy secret scan), `.husky/pre-push` (`verify`, then `test:unit --run`), the `prepare` script and a `lint-staged` block. Each hook step runs only when the project has its script.

### Agent rules

`--agent` takes any of `claude`, `cursor`, `codex`, `copilot` (comma-separated). Each gets the kit rules in its own format:

| Agent | Rules | Skills |
| --- | --- | --- |
| Claude Code | `.claude/rules/kit/*.md` | `.claude/skills/` |
| Cursor | `.cursor/rules/kit-*.mdc` | `.agents/skills/` |
| Codex | `.agents/rules/kit/*.md`, listed in a marked block of `AGENTS.md` | `.agents/skills/` |
| GitHub Copilot | `.github/instructions/kit-*.instructions.md` | `.github/skills/` |

A rule comes with the items it describes: `init` writes the overview, TypeScript and security rules; adding a form field brings the forms rule, adding a table the tables rule. `add` and `update` keep them in step. Your own text in `AGENTS.md` is never touched; only the block between the `kit:start` and `kit:end` markers is the kit's.

### Keeping your changes

`kit.lock.json` records a hash of every file the kit wrote. That is how `update` tells the kit's copy (safe to replace) from yours (kept and listed). Commit it. A file edited by you is never replaced without `--overwrite`.

## Plugging in your backend

The pieces work without setup. Where backends differ, set each once at startup:

- TanStack Query, for tables, infinite lists and uploads. Vue: `app.use(VueQueryPlugin, { queryClient: createQueryClient() })` in `main.ts`. React: `<QueryClientProvider client={createQueryClient()}>` around the app in `main.tsx`. `createQueryClient` is from `@/lib/queryClient`; `kit add` reminds you when it first installs the TanStack Query package.
- Tables: `configureTable({ fetcher, contract })` from `@/lib/table`: how to fetch a page and where your response keeps rows and pagination (`createContract`).
- Uploads: `configureUpload({ uploader })` from `@/lib/upload`: your storage, returning the id or url your API takes.
- Error bodies: `setApiErrorReader(reader)` from `@/utils/apiError`, when your client reports errors in another shape.
- Validation messages: call `setupYupLocale()` once at startup, so yup's own checks (`required`, `email`...) use the same English wording as the kit's rules. Pass your translator, `setupYupLocale(t)`, to translate them all.
- Language: components take their text through props; formatters follow `setFormatDefaults({ locale })`.

Examples for each: [`@masarat-tech/kit-core`](https://www.npmjs.com/package/@masarat-tech/kit-core).

## The core package

The framework-free pieces (formatters, table contract, yup rules, routes, permissions...) also ship as [`@masarat-tech/kit-core`](https://www.npmjs.com/package/@masarat-tech/kit-core), one package for Vue and React. It is never copied: `add` writes no core file into your project, installs the package with your other packages (or run `pnpm add @masarat-tech/kit-core` first), and the copies it writes import from it, so `pnpm update` updates them. `kit update` removes the core copies an older kit wrote when you did not edit them, and lists the ones you did.

## For maintainers

There is one starter per framework (`vue-starter-project/src`, `react-starter-project/src`) and each is the single source of its kit. The kit never holds code of its own; it describes the starters.

| File | What it holds |
| --- | --- |
| `kit.config.mjs` | Per framework: where the starter is, which of its paths are app code (never shipped), the lint files, the agent rules and the items that bring them. Shared: the core items and version. |
| `descriptions.mjs` | One line per item: `common` for both kits, then `vue` and `react` for what differs. `check` fails when an item has none. |
| `registry/<framework>.json`, `files/<framework>/`, `CATALOG.<framework>.md`, `../core/` | Generated by `kit build`. Do not edit. |

The core package is built from one starter (`core.from`, Vue). `kit check` fails when the other starter's copies of those files differ in anything but formatting, so one package serves both.

```sh
node bin/kit.mjs build         # regenerate both registries, bundles, core sources and docs (--framework vue|react for one)
node bin/kit.mjs check         # fails on anything stale or wrong (prepack runs build + check)
pnpm test                      # unit tests, including every item installing alone and the core README examples
pnpm trial                     # installs every item of each kit into an empty project and type-checks it
pnpm pack:trial                # packs the CLI, installs the tarball and runs add and init from it
```

Agent rules come from each starter's `.claude/rules/kit/*.md` and `.claude/skills/verify`; edit them there. To release: `kit build`, `pnpm test`, bump `version` here and `core.version` in `kit.config.mjs`, then `npm publish` here and `pnpm build && npm publish` in `../core`.
