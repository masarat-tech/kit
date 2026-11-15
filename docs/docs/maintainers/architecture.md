# How the kit is built

## `kit.config.mjs`

Lives in `kit/cli/`. It says:

- `source`: where the starter is.
- `core`: the npm package name and the list of framework-free items.
- `app`: path patterns that are application code and are never shipped (stores, router, locales, config...).
- `appBound`: items that import app code on purpose, such as the Axios client.
- `ambient`, `tooling`, `registries`: global typings, build-time packages, and files that list components in one object.

## `kit build`

Walks the starter, resolves every import (through barrels), groups files into items and writes `registry.json` with items, their npm packages, the items they need, the **tested exact versions** read from the starter's `node_modules`, and the core list. `--check` fails on unexpected app imports or an invalid core.

## What keeps it honest

`pnpm test` in `kit/cli` (46 tests) checks that:

- `registry.json` matches the source,
- no item imports app code unexpectedly,
- every item installs on its own into an empty project with all imports present,
- the core items import no framework and need nothing outside core.

`pnpm trial` installs all items into a scratch project and runs `vue-tsc` with the starter's strict settings.

## Purity guards

`lib/table` and `lib/upload` have specs that fail if they import `vue`, `axios`, TanStack or `@/`. The toast port may import nothing.

## Patterns used everywhere

- **Configure-once port** for anything backend-specific.
- **Declaration-merged global interface** for types an app must extend (`UploadContext`, `ToastVariants`, `ToastExtras`).
- **Generated registry file** (`Field`) merged per install.
- **Lockfile** (`kit.lock.json`) for safe pruning.

## The core package

`kit core --out ../core` copies the core items without specs, rewrites `@/` imports to relative `.js` paths and writes `package.json` (an exports map per item, peers from the tested versions) and `tsconfig.json`. `pnpm build` there compiles with `tsc`.

In a project that depends on the package, `kit add` skips core items and rewrites imports in the copies it writes (`@/lib/table` and neighbours such as `./toast` become `@masarat-tech/kit-core/lib/table`).

## Two demo projects

`kit/cli/scripts/demo-setup.sh` and `demo2-setup.sh` create a project from nothing, run `kit add`, install the printed packages, then type-check, test and build. `CORE=1 demo2-setup.sh` does the same with the core package linked.
