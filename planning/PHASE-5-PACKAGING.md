# Phase 5: not-done items from Phase 4, then packaging (`starter-kit/`)

Starter: 47 spec files, 1,569 tests; type-check 0 errors; lint 0 errors, 95 warnings (94 before, +1 for the new docs page, which uses the same `../` import as every other docs page); prettier clean; `vite build` passes. Kit CLI: 11 tests (`node --test "test/*.test.mjs"`). Nothing is committed. Other starters untouched.

## Not-done items from Phase 4, closed
| Item | What changed |
|---|---|
| Fallback file name `'File'` | `displayName(media, fallback)`; `fallbackName` in `FileUploadLabels` |
| `BaseInfiniteScrollSelect` / `InfiniteScrollSelect` | forward `clearLabel`, `removeLabel` to the combobox |
| `TablePagination` used vue-i18n | takes `labels` (`previous`, `next`, `rowsPerPage`), forwarded by `Table`. The app side is `composables/useTableLabels.ts` (translated labels, en and ar), passed at the 9 call sites (dashboard demo and docs pages) |
| Table empty states were English | same `useTableLabels()`; new `common.noResultsTitle`, `noSearchResults`, `noFilterResults` keys |
| Toast default titles and bodies | `createSonnerNotifier(defaults)`; `main.ts` passes i18n text; new `common.toast.*` keys |
| Offline toast and the global error toast | `common.stillOffline`, `common.unexpectedError` |
| `ExampleCard` `'Code'` | `codeLabel` prop |
| Docs | new "Kit Wiring" page (startup registrations, interceptors, `defineEnv`, `createQueryClient`, labels, registry); query-client sample fixed |

en and ar keys are in parity. Mutation checks on each new test.

## Gaps the packaging tests found in the starter (fixed)
- `ErrorBoundary` imported an image from `assets/`: now an `image` prop; `App.vue` passes it.
- `ui/chart/index.ts` re-exported all four chart components, so every chart depended on every other: removed; `ChartsDoc.vue` imports each chart from its own folder.
- `TextAreaWithMedia` reached its sibling `Textarea` through the `Field` aggregator (the whole form barrel): imports it directly.
- `composables/index.ts` and re-exports were not understood by the registry builder: fixed in the builder.

## `starter-kit/`
Zero dependencies, plain Node 20+. See `starter-kit/README.md`.
- `kit list | info | add | build`; `registry.json` is generated; `kit.config.mjs` holds the source path, app paths and app-bound items.
- `add` installs an item with everything it needs, keeps files you changed (unless `--overwrite`), is safe to repeat, syncs the `components/index.ts` barrel lines, and prints missing npm packages and app-bound items. `--dry-run` writes nothing.
- Tests: fixture project (build, closure order, dry run, overwrite, idempotence, barrel and line endings, CLI errors) and the real source (registry up to date, no unexpected app imports, **every item installs alone into an empty project with all imports present**, including names imported through barrels).

## Not covered
- Layouts other than `src/<same paths>` (DDD, monorepo): needs a path map.
- Vue only. React/Next needs its own source and registry.
- No update command; `add --dry-run` shows what differs.
- Not tried inside a real second project (type-check there). The closure test proves the files and imports are present, not that the other project's Tailwind, alias and tsconfig match.

## Trial in a scratch project (`pnpm trial` in `starter-kit/`)
Installed all items into a project with none of the starter's app code and type-checked it with the starter's `vue-tsc` and strict settings. First run: **363 errors**, from three gaps the earlier install test could not see:
1. `components/form/types.ts` (imported by 20 form files) was never shipped: files directly under `ui/` or `form/` were all treated as barrels. Now only `index.ts` is.
2. Type-only imports were ignored when computing dependencies. Now they count, and the install test checks them.
3. Ambient typings (`types/global.d.ts`: column `align`/`width`, `Prettify`, `Image`) are imported by nothing. New `ambient` setting in `kit.config.mjs`; the installer adds them with any component.
After the fixes: 116 items, 354 files, **2 errors, both the declared app-bound files** (`@/config/env`, `@/lib/api/endpoints`). Not yet done: a build or a run of the installed code in a different project.

## Review document
`node bin/kit.mjs review` writes `starter-kit/KIT-REVIEW.md`: the full folder tree with line counts and owning item, the barrel lines the installer syncs, files flagged by a scan (over 300 code lines, TODO, eslint-disable, `any`, literal text), a per-item table with Done and Notes columns, and every file as a checklist.

## Scope review (after the first review pass)

- Out of the kit, kept in the starter as app code: `components/card` (docs `ExampleCard`), `components/codeblock`, `components/ExceptionState.vue` (error pages). `ErrorBoundary` now uses `ErrorPlaceholder`.
- `constants/file-upload` moved to `components/form/shared/fileTypes.ts` (all five users are form files). The kit's `constants/` now holds `theme.ts` only.
- `TableErrorState` is now `ErrorPlaceholder`: `icon` or `image` (image wins), `imageAlt`, `testId`, `class` passthrough. No default image: the old one pointed at the starter's `assets/`. Table error text moved to the table `labels` (`errorTitle`, `errorDescription`, `retry`).
- `utils/formatter.ts`, `formatText.ts`, `formatStatus.ts` became the `utils/format/` folder (shared, currency, number, decimal, date, duration, fileSize, list, text), shipped as one kit item.
  - Every function takes `{ locale, fallback }`, reads numeric strings, and accepts `intl` (raw `Intl.*` options, wins over the named options). `setFormatDefaults` changes locale, currency and fallback once.
  - New: `formatCompactNumber`, `formatDateRange`, `formatRelativeTime`, `formatDuration`, `ellipsize`; options for units, compact, sign, accounting, significant digits, dayjs `pattern`, file size `units`/`separator`/`trimZeros`/`localized`, list `max`/`moreLabel`, truncate `separator`.
  - Behavior fixes: a `Date` or timestamp is an exact moment and no longer gets the UTC conversion (it shifted by the local offset before); `formatTime` reads like `formatDate`; `formatStatus` also splits `kebab-case`.
- Packaging check: an item that imports a folder barrel needs the barrel in the same item. The install-every-item test caught it.

## Locale pass (images, dates, numbers)

- `Image.vue`: the `'@/assets/images/...'` fallbacks were plain script strings Vite never resolves, so the fallback 404'd, and they tied the kit to the starter's assets. Built-in light and dark placeholders are now inline SVG (`image/placeholder.ts`); `fallback` still overrides. `EmptyPlaceholder` takes an `image` URL (+ `imageAlt`) like `ErrorPlaceholder`; `utils/getDynamicAssets.ts` is app code now. The four `*-placeholder*.webp` files are unused and still in `assets/images/`.
- Dates: presets and patterns follow the locale. English keeps the house style; other locales use `Intl` order and words. `pattern` tokens (names, AM/PM, digits) come from the locale (`utils/format/pattern.ts`, Gregorian calendar). `apiDate` is always ASCII. `numberingSystem` keeps 0-9 in an Arabic locale; `intl` still wins.
- Numbers: `fileSize` localizes digits and unit names (English keeps KB/MB; binary keeps KiB); `formatSubscriptZeros` and the `clock` duration write locale digits and decimal mark. `toPlainDecimalString` stays a machine format.
- A malformed locale tag falls back to the default (`resolveLocale`) instead of throwing during render.

## Real-project trial (kit-demo-app)

`kit-demo-app/` is a plain Vite + Vue project with 47 installed items (189 files) and a page that uses them with no Pinia, Router, Query or i18n. It passes `vue-tsc`, 10 tests (formatters, locale switch, table states, form validation, async file field, theme, dialog, placeholders, ErrorBoundary) and `vite build`. `starter-kit/scripts/demo-setup.sh` recreates it from nothing; run from a fresh directory it passed.

Found and fixed:
- `pnpm add` took `@tanstack/vue-table` 9 (starter: 8). `add` now prints exact tested versions, the tooling line, and warns on a major mismatch.
- `custom--check` (Checkbox, sonnerNotifier) pointed at the starter's `assets/icons`, and `css/index.css` failed the build without that folder. Both use `hugeicons--tick-02`; the `custom` icon set is removed from `css/index.css`.
- Format defaults were plain module state, so templates did not re-render on a locale change. They are `shallowReactive` now.
- `Image.vue`, `EmptyPlaceholder`, `getDynamicAssets`: see the locale pass above.

Found, not done (need an owner decision, each touches several files):
- No `kit init` (alias, Tailwind plugin, strict TS, css import).
- `components/form/index.ts` (the `Field` registry) is not installed; the demo wrote its own.
- `lib/yup` ships no default messages.
- With `vue` 3.5.45 and `vue-tsc` 3.3.14 (newer than the starter's lockfile) `form/select/Select.vue` fails type-check at the `UICombobox` v-model. Same code passes on 3.5.35 and 3.3.3, so a fresh install of the starter would hit it too.

## The four gaps, closed

- `Select.vue`: the combobox model is bridged through reka-ui's plain value type, so it compiles on `vue-tsc` 3.3.3 and 3.3.14 (the fresh demo now runs on the latest).
- `lib/yup`: `defaultYupMessages` and `createYupTranslator` (`lib/yup/messages.ts`); `setupYupLocale()` works with no argument. A spec fails if the defaults drift from `locales/en/yup.json`.
- `Field` registry: `kit.config.mjs` lists `registries`; `lib/fieldRegistry.mjs` keeps the entries whose files are installed (an async entry needs its component, its skeleton and its loader file) and merges into the project's copy (keeps edits and line endings, accepts shorthand keys).
- `kit init`: patches `vite.config`, `tsconfig.app.json` and `main.ts` when they have the Vite scaffold shape, reports `done` on a second run, prints the snippet otherwise.
- Found while testing the registry on the persistent demo: a hand-written shorthand key (`Select,`) was merged twice. Fixed and pinned.

## Backend config, and the second project (kit-demo-2)

**Config once, not per call.** `useDataTable`, `useDataInfiniteScroll` and `useTableState` no longer carry the starter's `{ data, meta }` contract or its Axios fetcher as a hidden default.
- `configureTable({ contract, fetcher })` (`lib/table/config.ts`) is called once in `main.ts`; a call can still pass its own, and a missing config throws a message that says what to call. The starter's own backend is `configureTable({ contract: createEnvelopeContract(), fetcher: fetchTableData })` in `main.ts` and in `tests/setup.ts`.
- `createContract({ request, response })` (`lib/table/mappingContract.ts`) describes a backend as data: param names (or `false`), filter style (`bracket`, `flat`, own function), sort values, computed `extra` params, and response paths (dotted, with alternatives) for items, total, page, limit, totalPages, hasNext/hasPrev, cursors. `hasNext` is worked out from what the backend reports when it is not stated. The per-call `flatFilters` option is gone (it is `createEnvelopeContract({ flatFilters })` now).
- `utils/apiError` no longer imports Axios: a duck-typed default reader handles Axios (`response.data`) and ofetch (`data` + `statusCode`), and `setApiErrorReader` teaches it any other shape. `lib/query-keys` is the starter's own registry and no longer ships.
- Side effect: `useDataTable` and `useDataInfiniteScroll` stopped depending on the app-bound `lib/api` item, so installing them pulls in no Axios client.

**The second project** passes `vue-tsc`, 12 tests and `vite build`, from nothing with `scripts/demo2-setup.sh`. Found and fixed through it:
- The numbered pagination's spoken names ("First Page", "Next Page", "Page 2") came from reka-ui and were English only; five table labels (`firstPage`, `previousPage`, `nextPage`, `lastPage`, `page`) now cover them, in the kit defaults and the starter's `en` and `ar`.
- A tooling package already in the main install line was printed twice.
- The kit's English yup messages and the project's own Arabic ones combine (`createYupTranslator` as the fallback).

Not proven yet: a project layout other than `src/` with the `@` alias (needs a path map), a React or Nuxt project, a browser run of either demo.

## Uploads: a port. Permissions: app code

**Uploads.** The presigned flow no longer lives inside `useUploadImage`, and the kit does not ship upload helpers.
- `lib/upload/` (pure, guarded by a purity spec) is only the port: `configureUpload({ uploader })` once at startup, and the `FileUploader` type, `({ serviceType, files }) => Promise<string>`. The project writes its own uploader (presigned urls, one multipart endpoint, any storage) and returns the id, key or url its API takes afterwards. The docs show two example uploaders to copy.
- `useUploadImage` and `useFormMedia` are generic (`serviceType` is a string; `StorageServiceType` is gone) and no longer import the app, so `composables/useUploadImage` is not app-bound.
- The starter's own backend is `lib/api/upload.ts` (app code, not shipped): a plain `FileUploader` with a bare `fetch` PUT, wired in `main.ts` and `tests/setup.ts`. Behavior and error messages are unchanged; `useUploadImage.spec` runs it, including storage rejecting a file and more urls than files.
- Kept as is on purpose: `MediaValue.mediaId` (it holds the reference, whatever it is), and the `mediaIdsToAdd` / `mediaUrlsToRemove` names that `extractMediaPayload` returns.
- Also removed on request: the `createPresignedUploader` / `createMultipartUploader` helpers and `readReference`.

**Permissions** are app code and stay out of the kit: every backend sends a different shape, and the kit does not guess. The starter's Pinia store derives `can()` from the signed-in user (`readPermissions` in `config/permissions.ts`, a plain `hasPermission` in `stores/permissions.ts`) and holds no data of its own; the auth store is untouched. A project changes those two files for its shape. (An earlier `lib/permissions` with shape presets was written and then removed for this reason.)

**Update note.** `kit add` never deletes a file the kit stopped shipping: after removing the upload helpers, the second project kept stale copies until they were deleted by hand. `--overwrite` replaces changed files only.

## Upload context is the app's; `kit prune`

- `UploadRequest` is `UploadContext` plus `files`, and `UploadContext` is an empty global interface in `lib/upload/types.ts` that each app declares for itself (`types/upload.d.ts`: the starter has `serviceType`). No kit file mentions `serviceType`. `uploadFormMedia(values, context, setFieldValue?)` requires the context only when the app declared required fields (`UploadFormMediaArgs`, checked by type tests). `kit-demo-2` declares nothing and calls `uploadFormMedia(values)`.
- The gap "`add` never deletes files the kit stopped shipping" is closed with `kit.lock.json` (a hash per installed file) and `kit prune [--dry-run]`: it removes obsolete files you have not edited, keeps the ones you changed, forgets the ones already deleted, and removes empty folders. `add` lists obsolete files after each run. Files installed before the lock existed are not tracked.
- Step 1 (copy or package) has its own write-up: `STEP-1-COPY-VS-PACKAGE.md`.
