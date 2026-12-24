# Start a project

Three ways, from the most blank to the most prepared. All of them end the same way: your project uses `@masarat-tech/kit-core`, owns the pieces it copied, and has `kit.lock.json` to track them.

## A. From scratch

For your own structure, or a project you already have. The full steps are in [Installation](/docs/installation):

```sh
pnpm create vite my-app --template vue-ts      # or react-ts
cd my-app && pnpm install
pnpm add @masarat-tech/kit-core
pnpm dlx @masarat-tech/kit add css/index form/input-text lib/queryClient
pnpm dlx @masarat-tech/kit init --agent claude
```

You choose every folder, and the kit follows: the default [layout](/docs/architectures#layouts) puts files in `src/components`, `src/composables`, `src/utils`.

## B. From an architecture

For a project that should start with a structure already decided: folders, import rules, routing, auth, a working page, lint, tests, agent rules. The result is a normal project, not a dependency on the example.

```sh
pnpm dlx @masarat-tech/kit create my-shop --arch domain-driven --framework react
```

| `--arch` | Framework | You get |
| --- | --- | --- |
| `standard` | Vue or React | The starter itself: a Vite SPA organised by technical concern |
| `domain-driven` | Vue or React | A Vite SPA split into domains (`src/app`, `src/core`, `src/domains`, `src/shared`) |
| `monorepo` | Vue or React | Turborepo + pnpm workspaces: three apps, a shared `packages/ui` filled by the kit |
| `nuxt` | Vue | A Nuxt SSR website |
| `next` | React | A Next.js SSR website |

`kit templates` prints the same list. What the command does:

1. Downloads the template from GitHub at the tag of your kit version (`v0.6.0`...), so the example matches the kit you run. If the tag does not exist yet it uses `main` and says so. `--ref <tag>` picks another one.
2. Writes it into the new folder (which must be empty or missing), without `node_modules` or build output, and sets the `name` in `package.json`.
3. Runs `git init` and installs with the package manager the template declares. `--no-git` and `--no-install` skip those.

Without `--arch` or `--framework` in a terminal, it asks. In a script it names the missing flag. For offline work or a fork, point `KIT_TEMPLATES_DIR` (or `--source`) at a local checkout of the examples repo.

Then `pnpm dev`. Add more pieces the usual way: `kit add <piece>`. In a template that uses a [layout](/docs/architectures#layouts) the lock file remembers it, so you pass nothing extra.

## C. Another app in a monorepo

Inside a monorepo made by `kit create --arch monorepo` (a `pnpm-workspace.yaml` next to a `turbo.json`):

```sh
kit app add shop                       # a Vite SPA app, like apps/base-template
kit app add crm --arch domain-driven   # a domain-driven app
kit app add site --arch website        # the SSR app (Nuxt for Vue, Next for React)
kit app list
kit app remove shop
```

`add` copies the monorepo's own template app (`apps/base-template`, `apps/domain-driven` or `apps/website`), or fetches it if you deleted it, then:

- renames the package to `@workspace/<name>` and links `@workspace/core`, `@workspace/ui` and `@workspace/locales`;
- gives it a free port (from 3000; `--port N` to choose) in its `dev`, `start` and `preview` scripts;
- adds `dev:<name>` and `build:<name>` to the root `package.json`;
- installs, so the workspace sees the new package (`--no-install` skips it).

The three template apps cannot be removed, and the names of the template apps and shared packages (`core`, `ui`, `locales`...) cannot be used for a new app.
