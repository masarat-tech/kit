# CLI commands

All commands run from anywhere. `--to` is the project folder; `--src-dir` is the project's source folder (default `src`).

## `kit list`

```sh
kit list [--type component|composable|lib|util|tokens|types|constants|ambient]
```

Shows every installable item. `*` marks a starter binding you edit for your backend.

## `kit info <item>`

```sh
kit info form/file-upload
```

Prints the item's files, npm packages and the other items it needs.

## `kit add <item...> --to <project>`

```sh
kit add form/file-upload ui/combobox --to ../my-app [--dry-run] [--overwrite] [--src-dir src]
```

Installs items and what they need. Prints the packages to install and any obsolete files. See [How it works](/guide/how-it-works) for the exact behavior. If the project's `package.json` depends on `@masarat-tech/kit-core`, the core items are not copied.

## `kit init --to <project>`

Patches a Vite scaffold: Tailwind plugin and `@` alias in `vite.config.ts`, `paths` in `tsconfig.app.json`, the CSS import in `src/main.ts`. Prints a snippet for anything it cannot patch. Marks: `~` patched, `=` already done, `!` do it by hand.

## `kit prune --to <project>`

```sh
kit prune --to . [--dry-run]
```

Removes files the kit stopped shipping that you did not edit. See [Update and prune](/guides/updating).

## For maintainers

| Command | What it does |
| --- | --- |
| `kit build [--check]` | Regenerates `registry.json` from the starter. `--check` fails on unexpected app imports or an invalid core |
| `kit core --out <dir>` | Writes the sources of `@masarat-tech/kit-core` into `<dir>` |
| `kit bundle` | Copies every file `kit add` can read into `files/`. Runs automatically before `npm pack`; a published CLI uses this folder because it cannot reach the starter |
| `kit review` | Writes `KIT-REVIEW.md`: every file the kit provides |

Tests: `pnpm test` in `kit/cli` (50 tests). `pnpm pack:trial` packs the CLI, installs the tarball in an empty folder and runs `kit add` from it. `pnpm trial` installs everything into a scratch project and type-checks it.
