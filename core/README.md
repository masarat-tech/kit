# @masarat-tech/kit-core

The framework-free logic of the starter kit as an npm package: table contract and fetcher port, upload port,
formatters, yup helpers, API error reading, labels, toast port, small utils. Nothing here imports Vue, a
UI library or app code.

**Generated, do not edit.** The source of truth is `vue-starter-project/src`. Regenerate and build:

```
node ../kit/cli/bin/kit.mjs build
node ../kit/cli/bin/kit.mjs core --out .
pnpm install && pnpm build
```

The package name and the item list live in `kit/cli/kit.config.mjs` (`core`).

Use it from a project: add it as a dependency (for now `pnpm add file:../core`), then `kit add` skips the
core items and the copies it writes import from `@masarat-tech/kit-core/<item>` (for example
`@masarat-tech/kit-core/lib/table`). Configure once at startup (`configureTable`, `configureUpload`,
`setApiErrorReader`, `configureFormatReactivity(shallowReactive)`, `setNotifier`).
