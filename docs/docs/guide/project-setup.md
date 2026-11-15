# Project setup

`kit init --to .` does the following, and you can do any step by hand.

## 1. The `@` alias

Kit files import each other with `@/`. Two places must agree:

```ts
// vite.config.ts
import { fileURLToPath, URL } from 'node:url';
export default defineConfig({
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
});
```

```jsonc
// tsconfig.app.json
{ "compilerOptions": { "paths": { "@/*": ["./src/*"] } } }
```

## 2. Tailwind v4 and the tokens

```ts
// vite.config.ts
import tailwindcss from '@tailwindcss/vite';
export default defineConfig({ plugins: [vue(), tailwindcss()] });
```

```ts
// src/main.ts
import './css/index.css';
```

`css/index.css` arrives with `kit add css/index`. It holds the design tokens (colors, radius, spacing) the components use. Edit the tokens to rebrand.

If the Vite template's own `import './style.css'` is still in `main.ts`, remove it: it restyles the page.

## 3. Packages

`kit add` prints what you need. Run it. A package you already have at a different **major** version is reported, because a different major can break a component.

## 4. The components barrel

Kit components import from `@/components`. `kit add` creates `src/components/index.ts` if it is missing and appends export lines for what you install.

## 5. The `Field` registry

Installing form components creates `src/components/form/index.ts`, an object such as `Field.Text`, `Field.Select`. Later installs add entries without touching yours.

## Layout

The kit writes to `src/` with the starter's paths. Other layouts (domain-driven folders, monorepos) are not supported yet. Pass `--src-dir` if your source folder is not `src`.
