# Introduction

The Masarat kit gives you the shared pieces of the Masarat Vue starter, for any Vue 3 project: form fields, tables, dialogs, placeholders, formatters, validation rules, the upload pipeline and more.

It is not a component library you install and import from `node_modules`. The `kit` command **copies the files into your project**. After that they are your code.

## Why copy

- **You can change anything.** A component does not fit? Edit its file. No wrapper, no override, no waiting for a release.
- **You see everything.** The code that runs is in your `src/`, not hidden in a package.
- **Updates are still easy.** The kit remembers what it copied (in `kit.lock.json`). When a new version comes out, `kit update` replaces the files you did not touch and tells you which ones you changed.

## How it works

1. You run `kit add form/input-text`.
2. The kit copies the field and **everything it needs** (`form/shared`, `ui/input`, `ui/label`...) into `src/`, adds the exports to `src/components/index.ts`, and installs the npm packages with your package manager.
3. It records each file and a fingerprint of its content in `kit.lock.json`.
4. Later, `kit update` compares: a file whose fingerprint still matches was not edited by you, so it can be replaced safely.

## What is in it

| Kind | Examples |
| --- | --- |
| Components | `Field.*` form fields, `Table`, `ConfirmDialog`, `FormDialog`, `PageWrapper`, `EmptyPlaceholder`... |
| UI primitives | Button, Dialog, Popover, Combobox, Tooltip... (reka-ui, styled with the kit's tokens) |
| Composables | `useDataTable`, `useDataInfiniteScroll`, `useFormMedia`, `useDarkTheme`... |
| Libraries | `lib/table`, `lib/upload`, `lib/yup`, `lib/queryClient` |
| Utilities | `utils/format`, `utils/apiError`, `utils/toast`, `utils/permissions`... |
| Styles | the colour, spacing and type tokens (`css/index`) |

`kit list` prints every piece with one line on what it is for.

## Where code goes

- `lib/` wires the app to a library or a backend, usually set up once at startup (`lib/table`, `lib/upload`, `lib/yup`).
- `utils/` holds plain functions you call anywhere (`utils/format`, `utils/apiError`).
- `constants/` holds fixed data (`constants/testIds`).

Next: [Installation](/docs/installation).
