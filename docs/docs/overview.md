# Overview

The kit is five parts. Each one owns one kind of thing, so you always know where to look and where to change.

| Part | What it is | Lives in |
| --- | --- | --- |
| **kit-core** | Pure TypeScript with no framework: formatters, yup rules, the table contract, the upload port, API error reading, permissions, route building, small helpers. One npm package for Vue and React, never copied. | `@masarat-tech/kit-core` |
| **kit CLI** | The framework pieces (Vue or React components, composables or hooks, styles, agent rules) and the commands that copy them into a project: `init`, `add`, `update`, `remove`, `diff`, `create`, `app`. | `@masarat-tech/kit` |
| **The starters** | Two complete apps, the Vue starter and the React starter. They are the **source** of the kit: every piece is written and tested there first. | `vue-starter-project`, `react-starter-project` |
| **kit-examples** | One repo of working projects in other architectures (domain-driven, monorepo, Nuxt, Next) that use the published kit. Each is a template for `kit create`. | `masarat-tech/kit-examples` |
| **These docs** | The only documentation. The pages about the kit itself also ship inside the CLI package, so an AI agent reads them through the [MCP server](/docs/mcp). | `kit/docs` |

## Who owns what

```
 starters (source)  ──kit build──▶  kit CLI  ──kit add──▶  your project
   pure TS files    ──kit build──▶  kit-core ──npm──────▶  your project
                                      │
                                      └── kit create / kit app ──▶ copies a template from kit-examples
```

- **Pure logic goes to kit-core.** A file with no framework import, no app import and no `.vue` or `.tsx` is a *core item*. The list is in `cli/kit.config.mjs`. Projects import it from the package (`@masarat-tech/kit-core/utils/format`); `kit add` never writes it to `src/`. `pnpm update` is the whole update.
- **Framework code is copied.** Components, composables and hooks, the stylesheet and the app-level wiring are files you own after `kit add`. `kit update` replaces the ones you did not edit.
- **Docs are written once.** Component pages are generated from the starters' demos; the guides are the pages of this section. Nothing is documented in a README that is also here.

## Which way to start

| You want | Use |
| --- | --- |
| A new project, your own structure | [Start from scratch](/docs/start#a-from-scratch): Vite + `kit init` + `kit add` |
| A new project with a proven structure | [`kit create`](/docs/start#b-from-an-architecture): domain-driven, monorepo, Nuxt, Next |
| Another app in an existing monorepo | [`kit app add`](/docs/start#c-another-app-in-a-monorepo) |
| Some pieces in a project you already have | [Adding pieces](/docs/adding) |

The structures are explained in [Architectures](/docs/architectures). Changing the kit itself is in [Maintaining the kit](/docs/maintaining).
