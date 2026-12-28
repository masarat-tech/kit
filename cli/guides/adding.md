# Adding pieces

```sh
pnpm dlx @masarat-tech/kit add ui/button
```

Name one or more pieces. `kit list` shows them all, `kit info <piece>` shows one: its files, packages and what it brings.

## What happens

```txt
ui/button, and what they need: utils/index, icon

Wrote 5 file(s).
  + src/utils/index.ts
  + src/components/icon/Icon.[Vue: vue | React: tsx]
  + src/components/icon/index.ts
  + src/components/ui/button/Button.[Vue: vue | React: tsx]
  + src/components/ui/button/index.ts

Added 2 export(s) to src/components/index.ts

Installing the packages they need with pnpm:
  pnpm add class-variance-authority@0.7.1 clsx@2.1.1 [Vue: reka-ui@2.9.8  | React: -]tailwind-merge@3.6.0 [Vue: vue@3.5.35 | React: radix-ui@1.8.4]
  pnpm add -D @tailwindcss/vite@4.3.0 @iconify/tailwind4@1.2.3 @iconify-json/hugeicons@1.2.28 tw-animate-css@1.4.0
```

1. **Files.** The button and what it uses (`icon`, `cn()` in `utils/index`) land in `src/`, at the same paths as in the kit.
2. **Barrels.** Export lines go into `src/components/index.ts` (and `src/[Vue: composables | React: hooks]/index.ts` for [Vue: composables | React: hooks]), so you import from `@/components`. Form fields also get their entry in the `Field` object (`src/components/form/index.ts`).
3. **Packages.** Installed with your package manager (from `packageManager` in `package.json`, else your lockfile), at the versions the kit was tested with. With pnpm, the kit first approves the one install script its packages need ([Vue: `vue-demi: true` | React: the one it names] under `allowBuilds` in `pnpm-workspace.yaml`), keeping the approvals you already have.
4. **Lock.** Every file is recorded in `kit.lock.json`.

Running `add` again is safe: files that already match are left alone.

## When a file already exists

If you already have a file the kit wants to write and it differs from the kit's, `add` keeps yours and lists it:

```txt
Kept 1 file(s) that differ from the kit (--overwrite replaces them, kit update replaces only unedited ones):
  ! src/components/ui/button/index.ts
```

`--overwrite` replaces it with the kit's version.

## Options

| Option | What it does |
| --- | --- |
| `--dry-run` | Shows what would be written and installed, writes nothing. |
| `--no-install` | Prints the install commands instead of running them. |
| `--overwrite` | Replaces files that differ from the kit. |
| `--to <dir>` | The project, when you are not in it. |

## Pieces that need setup

Most pieces work as soon as they are added. A few need one line at startup, and `add` tells you:

| Piece | Setup |
| --- | --- |
| tables, infinite lists, uploads | Vue: `app.use(VueQueryPlugin, { queryClient: createQueryClient() })`. React: `<QueryClientProvider client={createQueryClient()}>` around the app |
| `useDataTable`, `useDataInfiniteScroll` | `configureTable({ fetcher })` from `@masarat-tech/kit-core/lib/table`: how to fetch a page from your backend |
| `Field.ImageUpload`, `Field.FileUpload` | `configureUpload({ uploader })` from `@masarat-tech/kit-core/lib/upload`: where files go |
| `utils/toast` | `<Toaster />` once in `[Vue: App.vue | React: App.tsx]` |
