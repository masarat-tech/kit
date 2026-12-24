# Architectures

An architecture is a folder structure plus the rules about what may import what. The kit supports five. Pick by the shape of the product, not by taste: the kit's pieces work the same in all of them.

| Architecture | Frameworks | Choose it when |
| --- | --- | --- |
| [Standard](#standard) | Vue, React | One app, a small or medium team, features share a lot of UI |
| [Domain-driven](#domain-driven) | Vue, React | One app that is large, with business areas that should not know each other |
| [Monorepo](#monorepo) | Vue, React | Several apps (admin, customer, marketing) that share UI and logic |
| [Nuxt](#nuxt) | Vue | Content, SEO, server rendering |
| [Next](#next) | React | Content, SEO, server rendering |

Each has a working example in [`kit-examples`](https://github.com/masarat-tech/kit-examples), started with `kit create` ([Start a project](/docs/start#b-from-an-architecture)).

## Layouts

The kit stores its files in one shape: `components/…`, `composables/…` (or `hooks/…`), `utils/…`, `lib/…`, imported as `@/components/…`. A **layout** says where those folders go in your project and how the copies import each other. Choose it once:

```sh
kit init --layout domain-driven
kit add form/input-text --layout monorepo-ui --to packages/ui
```

| Layout | Files go to | Imports |
| --- | --- | --- |
| `standard` (default) | `src/components`, `src/composables`, `src/utils`, `src/lib` | `@/components/…` |
| `domain-driven` | `src/shared/ui`, `src/shared/composables`, `src/shared/utils`, `src/shared/lib`, `src/shared/constants`, `src/shared/types`, `src/shared/styles` | `@/shared/ui/…` |
| `monorepo-ui` | the same folders, inside the package you point `--to` at (`packages/ui/src`) | `@workspace/ui/…` |

The layout is saved in `kit.lock.json`. `update`, `remove` and `diff` read it from there, so you never repeat the flag. Asking for another layout in a project that already has installed files is refused: it would leave two copies.

## Standard

```
src/
  components/   ui/ form/ data-table/ …      shared components (the kit's)
  composables/  utils/  lib/  constants/  types/
  modules/<feature>/                          pages, routes, services, schemas, locales
  router/  stores/  locales/  config/
```

- Feature code lives in `modules/<feature>/`; code used by two features moves to the shared folders.
- A module may import shared folders, never another module's internals.
- This is the Vue and React starter, and the default of every `kit add`.

```sh
kit create my-app --arch standard --framework vue
```

## Domain-driven

```
src/
  app/        entry, router, providers: wires everything
  domains/<name>/   a business area: pages, api, schemas, components
  core/       cross-domain app code: auth, api client, config
  shared/     ui/  composables/  utils/  lib/    what the kit fills
```

- Imports go one way: `app → domains → core → shared`. `shared` imports nothing above it, and a domain never imports another domain.
- The kit fills `shared/` (layout `domain-driven`), so `shared/ui` is the component library of the project.

```sh
kit create my-app --arch domain-driven --framework react
```

## Monorepo

```
apps/
  base-template/   a Vite SPA (auth, dashboard)
  domain-driven/   a Vite SPA in the domain-driven structure
  website/         the SSR app (Nuxt or Next)
packages/
  ui/              components, composables, styles: filled by kit add (layout monorepo-ui)
  core/            app-level code every app shares: auth store, api client, router and env helpers
  locales/  eslint-config/  tsconfig/
```

- Turborepo runs the tasks; pnpm workspaces link the packages as `@workspace/*`.
- Pure helpers (formatters, yup rules, the table contract...) come from `@masarat-tech/kit-core`, in every app and package. `packages/core` holds only code that knows about *your* backend.
- Update the UI once, in `packages/ui`: `kit update --to packages/ui`. Every app gets it.
- No relative imports across `apps/*`; shared code goes through `@workspace/*`.
- Add and remove apps with [`kit app`](/docs/start#c-another-app-in-a-monorepo).

In `packages/ui/tsconfig.json`, map the alias to the sources, and give the package an `exports` entry for its folders so apps can import `@workspace/ui/components/…`:

```json
{ "compilerOptions": { "paths": { "@workspace/ui/*": ["./src/*"] } } }
```

```sh
kit create my-repo --arch monorepo --framework vue
```

## Nuxt

A Nuxt app for pages that must render on the server. Components that touch the browser (rich-text editor, charts, anything reading `window`) go in `<ClientOnly>`; the rest of the kit's Vue pieces work as they do in a SPA. Locales come from `@nuxtjs/i18n`; the kit's pieces take their text through props, so you pass `t(...)`.

```sh
kit create my-site --arch nuxt
```

## Next

A Next.js app (App Router). Kit components that use state, effects or browser APIs need `"use client"` at the top of the file or the page that uses them; the hooks and the core helpers are plain modules. Keep the kit's providers (query client, toaster) in one client component in the root layout.

```sh
kit create my-site --arch next
```
