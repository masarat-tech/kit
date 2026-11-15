# @masarat-tech/kit

Installs shared pieces of the starter (`vue-starter-project`) into another project. No dependencies: plain Node (20+).

The starter is the single source of truth. `registry.json` is generated from its import graph and lists every shareable item: a component folder (or single component file), a composable, a lib folder, a util. Each item has its files, the npm packages it imports and the other items it needs.

```sh
node bin/kit.mjs list [--type component]     # what can be installed (* = starter binding, edit for your backend)
node bin/kit.mjs info form/file-upload       # one item
node bin/kit.mjs init --to ../my-app          # @ alias, Tailwind plugin, tsconfig paths, css import (patches the Vite scaffold, else prints the snippet)
node bin/kit.mjs add form/file-upload ui/combobox --to ../my-app [--dry-run] [--overwrite]
node bin/kit.mjs prune --to ../my-app [--dry-run]   # remove files the kit stopped shipping (unmodified ones only)
node bin/kit.mjs build [--check]             # regenerate registry.json (--check: fail on unexpected app imports)
node bin/kit.mjs review                      # write KIT-REVIEW.md: every file the kit provides, for a manual review
node --test "test/*.test.mjs"                # or: pnpm test
node scripts/trial.mjs                       # or: pnpm trial (installs everything into a scratch project and type-checks it)
```

## What `add` does
- Installs the items and everything they need, once, into `<project>/src/` with the same paths.
- Keeps your changes: a file that differs from the source is skipped (listed), unless `--overwrite`. Identical files are left alone, so running it again is safe.
- Writes `components/form/index.ts` (the `Field.Text`, `Field.Select`... registry) with only the fields that are installed, and merges later installs into it without touching your lines. The components barrel then exports `./form`.
- Adds the matching export lines to the project's `components/index.ts` barrel (and creates it if missing), without touching the lines already there. Kit components import `@/components`, so the barrel must exist.
- Prints the npm packages the project is missing as a `pnpm add` line with the **tested exact versions** (what the starter had installed when `kit build` ran), plus a `pnpm add -D` line for the build tooling nothing imports (Tailwind plugin, icon set). It never installs anything. A package the project already has at another major than the tested one is reported.
- Records what it installed in `kit.lock.json` (a hash per file). When a later kit version stops shipping a file, `add` lists it, and `kit prune` removes the ones you have not edited and keeps the ones you changed. Files installed before the lock existed are not tracked: run `add` once to create it.
- Updating: run `add` again. Files that differ from the source are skipped; `--overwrite` replaces them.
- Tells you which installed items are starter bindings (`appBound`: today only the Axios client in `lib/api`) that you edit for your own backend.

The project needs the `@/` alias pointing at `src/` and the starter's Tailwind tokens (`css/`, item names `css/...`).

## Keeping it honest
`kit.config.mjs` says where the source is, which paths are app code (never shipped) and which items may import app code on purpose. `node --test` checks that
- `registry.json` is up to date with the source (run `kit build` after changing the starter),
- no shared item imports app code unexpectedly,
- **every item installs on its own into an empty project with all its imports present**, including type-only imports and names imported through barrels,
- the review lists every item and file.

`pnpm trial` goes further: it installs all items into a scratch project that has none of the starter's app code and runs the starter's own `vue-tsc` with the same strict settings. It ignores only the errors from the declared app-bound files (the env and endpoints a project writes itself). Ambient typings (`types/global.d.ts`: column meta, `Prettify`) are installed with any component, because nothing imports them.

## Try it
`scripts/demo-setup.sh <dir>` creates a Vite project, runs `kit add` for a set of items, installs the printed packages, and then type-checks, runs the demo's tests and builds. Every command is echoed. Run it from a scratch directory with a relative name (`create-vite` reads an absolute path as relative).

`scripts/demo2-setup.sh <dir>` does the same for a project that is nothing like the starter: vue-router, Pinia, vue-i18n (English and Arabic), `ofetch` instead of Axios and a Django REST style backend (`?q=&per_page=&page=`, `{ count, next, previous, results }`). It configures the backend once (`configureTable`, `createContract`, `setApiErrorReader`) and runs 12 tests against a mocked server.

## Not covered yet
- Layouts other than `src/<same paths>` (the DDD and monorepo layouts need a path map).
- Vue only: React and Next items need their own source and registry.
- No version or update command: re-run `add --dry-run` to see what differs from the source.
- `init` patches the Vite scaffold shapes only; anything else gets a snippet to paste.
