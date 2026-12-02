# @masarat-tech/kit

Copies the shared pieces of the Masarat Vue starter into your project: form fields, tables, dialogs, formatters, yup rules, the upload pipeline and more. The files land in your `src/` and are yours from then on: read them, change them, keep them. The kit only tracks what it wrote, so a later version can update the files you did not touch.

It also sets up what those pieces expect (the `@/` alias, Tailwind, ESLint, Prettier) and writes rules for your AI coding agent, so it uses the pieces instead of writing new ones.

Plain Node 20+, no dependencies of its own. `add` and `init` install the packages the pieces need with your project's package manager (pnpm, npm, yarn or bun: from `packageManager` in package.json, else the lockfile), at the versions the kit was tested with. `--no-install` prints the commands instead.

## Quick start

In a Vite + Vue + TypeScript project (`pnpm create vite my-app --template vue-ts`):

```sh
npx @masarat-tech/kit add css/index form/input-text lib/yup data-table
npx @masarat-tech/kit init --agent claude      # alias, Tailwind, tsconfig paths, styles, ESLint, Prettier, agent rules
pnpm add @vee-validate/yup                      # used by the form below, not by the kit pieces
```

Add first: `init` then finds the stylesheet to import and writes the agent rules for what you added. Remove the template's `import './style.css'` from `src/main.ts` (init reminds you).

With pnpm 11, the kit approves the one install script its packages need (`vue-demi`, through `reka-ui`) by adding `vue-demi: true` under `allowBuilds` in `pnpm-workspace.yaml`. Your own approvals there stay as they are (`pnpm add --allow-build` would replace them).

Then use them:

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

Every piece and what it is for: `kit list`, or `CATALOG.md` in the package (`node_modules/@masarat-tech/kit/CATALOG.md`).

## Commands

`--to <project>` defaults to the current folder. `kit <command> --help` shows the options.

| Command | What it does |
| --- | --- |
| `kit init` | Prepares the project: `@/` alias and Tailwind in the Vite config, `paths` in tsconfig, the kit stylesheet in `main.ts`, ESLint and Prettier (and installs them). `--agent <names>` adds agent rules, `--hooks` a pre-commit hook (husky + lint-staged), `--no-lint` skips ESLint and Prettier, `--no-install` prints the install command. |
| `kit add <item...>` | Copies the items and every item they need, and installs their packages. A file you changed is kept (`--overwrite` replaces it); `--dry-run` shows what would change; `--no-install` prints the install commands instead of running them. |
| `kit update` | Brings everything installed to this kit version: replaces the files you did not edit, adds new ones, removes the ones the kit dropped, lists the files you edited so you can merge by hand, and installs packages a new version needs. Lint and agent files too. `--dry-run` first. |
| `kit remove <item...>` | Takes items out: deletes their files you did not edit, removes their barrel lines and `Field` entries, keeps and lists the files you edited. Refuses an item another installed item needs. Lists the packages nothing uses any more (it does not uninstall them). |
| `kit diff [item...]` | Before updating: lists which installed files the kit changed, added or dropped, and which you edited. With an item, prints the changes as a diff. |
| `kit list [--type component]` | Every item with a one-line description. |
| `kit info <item>` | One item: its files, packages and the items it brings. |

### What init changes

Nothing is overwritten. For each step it either makes the change, says it is already done, or prints the snippet to add yourself.

- `vite.config.*`: the Tailwind plugin and the `@` alias. `tsconfig`: `"@/*": ["./src/*"]`. `src/main.ts`: `import './css/index.css'` (after `kit add css/index`; remove the Vite template's `style.css` import).
- ESLint and Prettier: `eslint.config.ts`, `.prettierrc`, `.prettierignore` and the `lint`, `lint:fix`, `format` scripts. If you already have a config in any form (`.eslintrc.*`, a `prettier` key, a script of the same name), yours stays and init tells you where the kit's copy is to compare. With `--hooks`: `.husky/pre-commit`, the `prepare` script and a `lint-staged` block.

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

- TanStack Query, for tables, infinite lists and uploads: `app.use(VueQueryPlugin, { queryClient: createQueryClient() })` in `main.ts` (`createQueryClient` from `@/lib/queryClient`). `kit add` reminds you when it first installs `@tanstack/vue-query`.
- Tables: `configureTable({ fetcher, contract })` from `@/lib/table`: how to fetch a page and where your response keeps rows and pagination (`createContract`).
- Uploads: `configureUpload({ uploader })` from `@/lib/upload`: your storage, returning the id or url your API takes.
- Error bodies: `setApiErrorReader(reader)` from `@/utils/apiError`, when your client reports errors in another shape.
- Validation messages: call `setupYupLocale()` once at startup, so yup's own checks (`required`, `email`...) use the same English wording as the kit's rules. Pass your translator, `setupYupLocale(t)`, to translate them all.
- Language: components take their text through props; formatters follow `setFormatDefaults({ locale })`.

Examples for each: [`@masarat-tech/kit-core`](https://www.npmjs.com/package/@masarat-tech/kit-core).

## The core package

The framework-free pieces (formatters, table contract, yup rules, routes, permissions...) also ship as [`@masarat-tech/kit-core`](https://www.npmjs.com/package/@masarat-tech/kit-core). When your project depends on it, `add` skips those pieces and the copies it writes import them from the package, so `pnpm update` updates them.

## For maintainers

The starter (`vue-starter-project/src`) is the single source. The kit never holds code of its own; it describes the starter.

| File | What it holds |
| --- | --- |
| `kit.config.mjs` | Where the starter is, which of its paths are app code (never shipped), the core items and version, the lint files, the agent rules and the items that bring them. |
| `descriptions.mjs` | One line per item. `check` fails when an item has none. |
| `registry.json`, `files/`, `CATALOG.md`, `../core/` | Generated by `kit build`. Do not edit. |

```sh
node bin/kit.mjs build         # regenerate registry, bundle, core sources and docs from the starter
node bin/kit.mjs check         # fails on anything stale or wrong (prepack runs build + check)
pnpm test                      # unit tests, including every item installing alone and the core README examples
pnpm trial                     # installs every item into an empty project and type-checks it
pnpm pack:trial                # packs the CLI, installs the tarball and runs add and init from it
```

Agent rules come from the starter's `.claude/rules/kit/*.md` and `.claude/skills/verify`; edit them there. To release: `kit build`, `pnpm test`, bump `version` here and `core.version` in `kit.config.mjs`, then `npm publish` here and `pnpm build && npm publish` in `../core`.
