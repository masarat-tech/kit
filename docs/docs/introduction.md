# Introduction

The Masarat kit gives you the shared pieces of the Masarat starters, for any Vue 3 or React 19 project: form fields, tables, dialogs, placeholders, formatters, validation rules, the upload pipeline and more.

It is not a component library you install and import from `node_modules`. The `kit` command **copies the files into your project**. After that they are your code.

## Vue and React

There is one kit per framework, built from one starter each, with the same pieces under the same names: a `Field.Text` is a `Field.Text` in both. The CLI picks the kit from your `package.json` (`react` or `vue`) and remembers it in `kit.lock.json`; `--framework vue|react` overrides it.

What the framework changes: Vue forms use vee-validate and fields are bound by `name` or `v-model`; React forms use react-hook-form and fields are bound by `name` inside a `Form`, or by `value` and `onValueChange` on their own. Vue has `composables/`, React has `hooks/`. Every page of this site shows the framework you picked with the Vue | React switch at the top: the same pages, with the commands, props and examples of that kit. React components take the same props, with callbacks (`onValueChange`, `onSort`...) where Vue has events.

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
| UI primitives | Button, Dialog, Popover, Combobox, Tooltip... (reka-ui in Vue, Radix in React, styled with the kit's tokens) |
| Composables / hooks | `useDataTable`, `useDataInfiniteScroll`, `useFormMedia`, `useDarkTheme`... (`composables/` in Vue, `hooks/` in React) |
| Libraries | `lib/table`, `lib/upload`, `lib/yup`, `lib/queryClient` |
| Utilities | `utils/format`, `utils/apiError`, `utils/toast`, `utils/permissions`... |
| Styles | the colour, spacing and type tokens (`css/index`) |

`kit list` prints every piece with one line on what it is for.

## Where code goes

- `lib/` wires the app to a library or a backend, usually set up once at startup (`lib/table`, `lib/upload`, `lib/yup`).
- `utils/` holds plain functions you call anywhere (`utils/format`, `utils/apiError`).
- `constants/` holds fixed data (`constants/testIds`).

## The core package

The framework-free pieces (formatters, the table contract, the upload port, yup rules, API error reading, routes, permissions, small utils) also ship as one npm package, [`@masarat-tech/kit-core`](https://www.npmjs.com/package/@masarat-tech/kit-core). Every project uses it, and it is never copied: `kit add` writes no core file into `src/`, and the components it copies import them from the package (`@masarat-tech/kit-core/utils/format`). `pnpm update` updates them, so there is nothing to merge. `kit add` installs the package for you; [Installation](/docs/installation) installs it first.

Components, composables or hooks, and styles are copies you own. The core package is the same one for both frameworks.

Next: the [Overview](/docs/overview) of the five parts, then [Start a project](/docs/start).
