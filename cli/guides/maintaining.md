# Maintaining the kit

For whoever changes the kit itself. If you only use it, you do not need this page.

## The rule

**The starters are the source.** Every component, hook, composable, helper and rule is written, tested and demonstrated in `vue-starter-project` or `react-starter-project`. Nothing is edited in `kit/cli/files`, `kit/core/src`, `kit/cli/registry` or `kit/cli/guides`: they are generated.

| You change | You run | Generated |
| --- | --- | --- |
| A piece in a starter | `kit build` | `registry/*.json`, `files/`, `CATALOG.*.md`, `kit/core/` (from the Vue starter) |
| A guide in `kit/docs/docs/*.md` | `kit build` | `cli/guides/` (shipped in the package) |
| The list of core items | edit `kit.config.mjs`, `kit build` | `kit/core/` |
| A template architecture | edit it in `kit-examples` | nothing |

`kit check` fails when anything generated is stale, when an item imports app code, when core is not framework-free or differs between the two starters, or when an item has no description. Run it, and `pnpm test`, before every commit in `kit/`.

## Changing a piece

1. Change it in the **Vue starter**, with its spec and its demo in the starter's doc module.
2. Make the same change in the **React starter** with the same names and props. The kit promises that `Field.Text` is `Field.Text` in both.
3. If the change is in a core item, both starters must have identical files (formatting aside); `kit check` compares them.
4. In each starter, run `pnpm verify` and the unit tests.
5. In `kit/`: `kit build`, `kit check`, `pnpm test`, `pnpm trial` (installs every item in every layout and type-checks it), and the docs build (`cd docs && pnpm build`).
6. Update the guide or the generated page if behaviour changed.

A new item needs a description in `descriptions.mjs`, and an agent rule bundled with it in `kit.config.mjs` when it has rules for agents.

## Writing a docs page

Every page is written once and shown for both kits, with the same title, sidebar and layout; only what depends on the framework changes. The React copy under `docs/react/` is generated (git-ignored) by `pnpm sync`, which `pnpm dev` and `pnpm build` run.

- **A word or two:** `[Vue: v-model | React: value]`, also inside code blocks and backticks.
- **A longer part:** `<!--vue-->` … `<!--/vue-->` and `<!--react-->` … `<!--/react-->`, each marker alone on its line, never nested.
- **A live example:** `<Example name="button/Sizes" />` loads `examples/button/Sizes.vue` and `examples/button/Sizes.tsx`. The React one is a default-exported component in the same folder. A missing twin shows a "No react example yet" note.
- **Props:** `<Props file="form/input-text/InputText.vue" />` for Vue, `<Props item="form/input-text" type="InputTextProps" />` for React, each in its own block.
- **Install:** `<Install item="utils/format" />` knows the kit; write `[Vue: composables | React: hooks]/useDialog` for a path that differs.

While `pnpm dev` runs, saving a page refreshes its React copy. Run `pnpm build` before pushing; the Docs workflow does the same. Guides in `docs/docs/` are also shipped inside the CLI package: `kit build` writes both kits' wording there, labelled `[Vue: … | React: …]`.

## Changing an architecture

The examples are ordinary projects that use the *published* kit. To change one:

1. Edit it in `kit-examples/<folder>`.
2. Pull in newer kit pieces with `kit update` (the folder has its `kit.lock.json`).
3. `pnpm verify` in that folder. CI runs it for every folder.

A change that every architecture should have starts in a starter, goes through a kit release, and reaches the examples with `kit update`. It is never copied by hand between folders.

## Releasing

Order matters, because each step is installed by the next:

1. **kit-core.** Bump `core.version` in `kit.config.mjs` when a core item changed (minor for new, major for breaking), `kit build`, build the package, publish it.
2. **kit CLI.** Bump `version` in `cli/package.json`, `kit build` and `kit check` (the prepack step does both), publish.
3. **Examples.** In `kit-examples`, bump the kit and core versions, run `scripts/update-all.mjs` (it runs `kit update` and `pnpm verify` in every folder), commit, and tag `v<kit version>`. `kit create` downloads that tag, so a kit release without a matching tag makes it fall back to `main` with a warning.
4. **Docs.** Deploy the docs site from the same commit.

Publishing is a manual step with the maintainer's own npm login; nothing in the repo publishes on its own.

## Where things are

| | |
| --- | --- |
| Registry, files, layouts, commands | `kit/cli` (`lib/`, `bin/kit.mjs`, `templates.json`) |
| Core package | `kit/core` (generated; `kit build`) |
| Docs site | `kit/docs` (VitePress; `docs/` guides, `scripts/` generators) |
| Starters | `vue-starter-project`, `react-starter-project` |
| Examples | `kit-examples` |
