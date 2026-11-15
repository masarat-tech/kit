# Quick start

This creates a new project and adds a few kit items. Replace `<kit>` with the path to the kit folder until the CLI is published (see [Publishing](/maintainers/publishing)).

::: tip Shorthand
Every command below uses `kit`. Until it is on npm, define it once:

```sh
alias kit="node /path/to/kit/cli/bin/kit.mjs"
```
:::

## 1. Create a Vite project

```sh
pnpm create vite@latest my-app --template vue-ts
cd my-app
printf 'allowBuilds:\n  vue-demi: false\n  msw: false\n' > pnpm-workspace.yaml
pnpm install
```

The `pnpm-workspace.yaml` line is needed with pnpm 11, which blocks install scripts unless you allow them.

## 2. Add kit items

```sh
kit add ui/button ui/dialog form/input-text data-table utils/format --to .
```

The command writes files and prints two install lines, for example:

```
Install these packages:
  pnpm add @tanstack/vue-table@8.21.3 reka-ui@2.9.8 ...

Build tooling (styles and icons):
  pnpm add -D @tailwindcss/vite@4.3.0 @iconify/tailwind4@1.2.3 ...
```

Run both lines as printed. The versions are the tested ones.

## 3. Set the project up

```sh
kit init --to .
```

`kit init` patches `vite.config.ts` (Tailwind plugin and `@` alias), `tsconfig.app.json` (paths) and `src/main.ts` (the CSS import). For anything it cannot patch it prints a snippet to paste. Details: [Project setup](./project-setup).

## 4. Check it

```sh
pnpm exec vue-tsc --noEmit -p tsconfig.app.json
pnpm dev
```

## 5. Configure your backend

If you installed `data-table`, uploads or form helpers, configure them once. Start at [Configure once](/configure/overview).

## Next

- Browse all [items](/reference/generated/).
- Use the [core package](./the-core-package) for the framework-free logic.
