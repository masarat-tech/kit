# The core package

`@masarat-tech/kit-core` holds the framework-free logic as an npm package. It has no Vue, no UI library and no app imports.

::: warning Not published yet
Until it is on npm, link it from the repository: `pnpm add file:../core`. See [Publishing](/maintainers/publishing).
:::

## What it contains

See the generated [contents table](/reference/generated/core). In short: the table contract and fetcher port, the upload port, formatters, yup helpers, API error reading, labels, the toast port, and small utils.

## Using it

```sh
pnpm add @masarat-tech/kit-core
kit add data-table --to .
```

When your `package.json` depends on the package, `kit add` **does not copy** its items. The copies it does write import from the package:

```ts
// before (plain copy mode)
import { configureTable } from '@/lib/table';
// after (package mode)
import { configureTable } from '@masarat-tech/kit-core/lib/table';
```

Write your own imports the same way. Each item has its own path, matching its name in the registry.

## You cannot edit it, so configure it

Everything you would have edited is a port. See [Configure once](/configure/overview). Types you need to extend (`UploadContext`, `ToastVariants`, `ToastExtras`) are global interfaces you declare in your own `.d.ts` file.

## Peer packages

The package needs `yup`, `dayjs` and `libphonenumber-js`. `kit add` includes them in the install line it prints.

## Without the package

Do not depend on it and every item is copied, with `@/` imports. Both modes work; the package is for projects that want bug fixes by version bump.
