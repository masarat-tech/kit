# Installation

How to start a project from scratch with the kit, with Vue or React. For an existing Vite + TypeScript project, start at step 2. To start from a ready structure (domain-driven, monorepo, Nuxt, Next) use [`kit create`](/docs/start#b-from-an-architecture) instead.

## 1. Create the app

::: code-group

```sh [Vue]
pnpm create vite my-app --template vue-ts
```

```sh [React]
pnpm create vite my-app --template react-ts
```

:::

```sh
cd my-app
git init
pnpm install
```

## 2. Install the core package

The framework-free pieces (formatters, table contract, yup rules, API error reading, routes, permissions, upload port...) are never copied into your project. They come from one npm package, the same for Vue and React, and the pieces you copy import from it.

```sh
pnpm add @masarat-tech/kit-core
```

Its peer dependencies (`yup`, `dayjs`, `libphonenumber-js`) install with it. `kit add` also adds the package when it is missing, but installing it first keeps the lock file in one step.

## 3. Add the first pieces

The styles first, then what you need. Each piece brings the pieces it depends on; the ones that live in the core package are not copied, your code imports them from `@masarat-tech/kit-core`.

```sh
pnpm dlx @masarat-tech/kit add css/index form/input-text lib/queryClient
```

`npx`, `yarn dlx` and `bunx` work the same way. The kit installs the npm packages with your package manager, at the versions it was tested with.

## 4. Set up the project

```sh
pnpm dlx @masarat-tech/kit init --agent claude
```

`init` changes only what is missing and never overwrites your files:

| File | Change |
| --- | --- |
| `vite.config.ts` | adds the Tailwind plugin and the `@` alias |
| `tsconfig.app.json` | adds `"@/*": ["./src/*"]` |
| `src/main.ts` (Vue) or `src/main.tsx` (React) | imports `./css/index.css` |
| `eslint.config.ts`, `.prettierrc`, `.prettierignore` | the kit's lint and format setup, plus the `lint`, `lint:fix`, `format` scripts |
| `.claude/` (or `.cursor/`, `.agents/`, `.github/`) | rules for your AI agent, see [AI agents](/docs/agents) |

Then remove the Vite template's own stylesheet import from the entry file (`./style.css` in Vue, `./index.css` in React); it restyles the page.

Options: `--agent claude,cursor,codex,copilot` (any of them), `--hooks` for git hooks (pre-commit: lint the staged files, type-check, scan for secrets; pre-push: `pnpm verify` and the tests), `--no-lint` to skip ESLint and Prettier.

## 5. Wire the app once

::: code-group

```ts [Vue: src/main.ts]
import { createApp } from 'vue';
import { VueQueryPlugin } from '@tanstack/vue-query';
import App from './App.vue';
import './css/index.css';
import { createQueryClient } from '@/lib/queryClient';
import { setupYupLocale } from '@masarat-tech/kit-core/lib/yup';

setupYupLocale();

createApp(App).use(VueQueryPlugin, { queryClient: createQueryClient() }).mount('#app');
```

```tsx [React: src/main.tsx]
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { QueryClientProvider } from '@tanstack/react-query';
import App from './App';
import './css/index.css';
import { createQueryClient } from '@/lib/queryClient';
import { setupYupLocale } from '@masarat-tech/kit-core/lib/yup';

setupYupLocale();

const queryClient = createQueryClient();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <App />
    </QueryClientProvider>
  </StrictMode>
);
```

:::

- `VueQueryPlugin` (Vue) or `QueryClientProvider` (React) is needed by tables, infinite lists and uploads. `kit add` reminds you the first time it installs TanStack Query.
- `setupYupLocale()` makes yup's own messages use the kit's wording. Pass your translator, `setupYupLocale(t)`, to translate them.
- If you use toasts, add `<Toaster />` once in `App.vue` (from `@/components`) or `App.tsx` (from `@/components/ui/sonner`), after `kit add ui/sonner utils/toast`.

## 6. Use a piece

::: code-group

```vue [Vue]
<script setup lang="ts">
  import { useForm } from 'vee-validate';
  import { toTypedSchema } from '@vee-validate/yup';
  import * as yup from 'yup';
  import { Field } from '@/components/form';
  import { rules } from '@masarat-tech/kit-core/lib/yup';

  const schema = yup.object({ email: rules.email() });
  const { handleSubmit } = useForm({ validationSchema: toTypedSchema(schema) });
  const submit = handleSubmit(async (values) => {
    await fetch('/api/subscribe', { method: 'POST', body: JSON.stringify(values) });
  });
</script>

<template>
  <form @submit="submit">
    <Field.Text name="email" label="Email" test-id="email" />
  </form>
</template>
```

```tsx [React]
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { Field } from '@/components/form';
import { Form } from '@/components/ui/form';
import { rules } from '@masarat-tech/kit-core/lib/yup';

const schema = yup.object({ email: rules.email() });

export function Subscribe() {
  const form = useForm({ resolver: yupResolver(schema), defaultValues: { email: '' } });
  return (
    <Form
      form={form}
      onSubmit={(values) => fetch('/api/subscribe', { method: 'POST', body: JSON.stringify(values) })}
    >
      <Field.Text name="email" label="Email" testId="email" />
    </Form>
  );
}
```

:::

The Vue form uses `@vee-validate/yup` (`pnpm add @vee-validate/yup`), the React form `@hookform/resolvers` (`pnpm add @hookform/resolvers`).

```sh
pnpm dev
```

## Commit the lock file

Commit `kit.lock.json` with your code. It is how `kit update` and `kit remove` tell the kit's copies from your changes.
