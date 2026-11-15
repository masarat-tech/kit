# Publishing to npm

Goal: anyone at Masarat (and, if you choose, anyone else) can run `npx <cli> add ...` and `pnpm add <core>` without having this repository.

Publisher: **Beshoy Morad**, Head of Frontend, Masarat.

## Decisions

- **Names (decided):** CLI `@masarat-tech/kit`, core `@masarat-tech/kit-core`. The npm organization is `masarat-tech`, created by the publisher; the publisher is logged in as its owner. (The scope `@masarat` was dropped because the organization has this name.)
- **License: MIT.** Anyone may use, copy and modify the published packages. Changing it later does not affect versions already published.
- **Visibility (decided): public.** Anyone can read the packages. The CLI package will contain the component source (the design) of the starter, so only publish what you are happy to have public.

Other names that were considered: `mason-kit`, `frontkit`, `keystone-kit`, `foundry-kit` (the unscoped ones were unpublished when checked) and the personal scope `@beshoymorad/*`. A company scope was preferred because it survives people changing roles.

## What is published

Three artifacts, not one:

1. **The core package** `@masarat-tech/kit-core` (`kit/core/`): built with `tsc` on `prepack`, exports map per item, peer dependencies, `publishConfig.access: public`.
2. **The CLI** `@masarat-tech/kit` (`kit/cli/`, `bin: kit`). `kit bundle` copies the 366 files it can install into `files/`, and `prepack` runs `kit build --check` and `kit bundle` before `npm pack`. Where the starter is absent (an installed package) `kit add` reads `files/`. `pnpm pack:trial` proves it: it packs, installs the tarball in an empty folder and runs `kit add` from there (166 kB, no spec files).
3. **This documentation site.** Hosted as a static site (not on npm).

## Status

| Step | State |
| --- | --- |
| npm account, organization `masarat-tech`, `npm login` | Done |
| Package names | Done |
| CLI bundling and pack trial | Done |
| Core metadata (`publishConfig`, `prepack`, `engines`) | Done |
| Git repository `masarat-tech/kit` (private), `repository`, `homepage`, `bugs`, `author` fields | Done |
| License: MIT, copyright Masarat (`LICENSE` in the repo root and in both packages) | Done |
| Remove `"private": true` from `kit/cli/package.json` | At the first publish |
| First publish under the `next` tag, then install from the registry and run the demo script | To do |

## First publish checklist

1. `cd kit/cli && node bin/kit.mjs build --check && pnpm test && pnpm pack:trial`
2. `cd kit/cli && node bin/kit.mjs core --out ../core && cd ../core && pnpm install && pnpm build`
3. `cd kit/core && npm pack --dry-run`, then read the list: only `dist/`, `README.md`, `package.json`.
4. Same for `kit/cli`: only `bin/`, `lib/`, `files/`, `registry.json`, `kit.config.mjs`, `README.md`.
5. Remove `"private": true` from the CLI, then publish core first: `npm publish --tag next` (the access is already public).
6. In a fresh folder: `npm create vite`, `npx @masarat-tech/kit@next add ...`, `pnpm add @masarat-tech/kit-core@next`, run the demo script against them.
7. If it works, `npm dist-tag add <package>@0.1.0 latest`.

## Versioning

Semantic versioning, starting at `0.x` while the API settles. The CLI and core version separately: a registry change bumps the CLI, a logic fix bumps core. Because `kit add` prints the tested package versions, the CLI version also records which dependency versions were tested.

## Release routine

```
1. change vue-starter-project, run its tests
2. kit build --check && pnpm test        (kit/cli)
3. kit core --out ../core && pnpm build   (kit-core)
4. bump versions, then npm publish --access public   (core first, then CLI)
5. run demo2-setup.sh against the published versions
```

Later this becomes a GitHub Action that publishes on a tag, with npm provenance so the package shows it was built from this repository.

## Rules after publishing

- A published version cannot be replaced. A mistake is fixed with a new version; `npm deprecate` marks the bad one.
- `npm unpublish` is limited after 72 hours, so treat every publish as permanent.
