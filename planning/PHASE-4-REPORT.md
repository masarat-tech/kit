# Phase 4 report: components, RTL, strings, registry (`vue-starter-project`)

Plan: `PHASE-4-PLAN.md`. Strings decision (owner): **option B**, label props with English defaults, no vue-i18n inside kit components.
Totals: 46 spec files, 1,559 tests. Type-check 0 errors. Lint 0 errors, 94 warnings (same as before Phase 4). Prettier clean. `vite build` passes. No non-component import cycles. Everything is uncommitted.

## 4.1 Coupled components
- `Tabs.vue`: removed the permission-store filter. The caller filters its own tabs.
- `ErrorBoundary.vue`: no env import. `showDetails` defaults to `import.meta.env.DEV`; new `retryLabel` prop.
- `components/coupling.spec.ts`: a component may not import `@/stores`, `@/router`, `@/config`, `@/locales`, `@/lib/api`, `@/modules`, `@/pages`, `@/services`. One allowed exception: `LanguageSwitcher.vue` (app shell). 285 tests, one per file.
- The other 9 files that import app paths turned out to import kit pieces (`utils/toast` port, `useFormMedia`, `useVirtualScroll`, `useDarkTheme`, the data composables). They ship together.

## 4.2 RTL
- 29 files rewritten to logical classes (`ps/pe`, `ms/me`, `start/end`, `text-start`, `border-s/e`, `rounded-s/e`). Arrow icons got `rtl:rotate-180`.
- Left physical on purpose: centering (`left-1/2`, `left-[50%]`) and popover `data-[side=...]` animations.
- `components/rtl.spec.ts` fails on any new physical class or an unflipped arrow (415 tests).
- Not checked in a browser. Number and color fields keep their content direction; only icon and button sides mirror. Look at them once in Arabic.

## 4.3 Strings (option B) and file sizes
The plan said "about 20 strings". The real count was about **70** in 25 files. Template literals, script strings and bare text nodes had hidden most of them, and the Table and InfiniteScrollTable empty states were still English.

How it works:
- A component with one or two strings gets plain props (`closeLabel`, `searchPlaceholder`, `stepsLabel`, `clearLabel`, `showLabel`/`hideLabel`, `imageAlt`, `copiedMessage`, `cancelLabel`, `applyLabel`).
- A component with more gets `labels?: Partial<XLabels>`, merged over the defaults in an editable `labels.ts` beside it: `data-table`, `file-upload`, `image-upload`, `input-color`, `phone` (`labels`), `editor` (`toolbarLabels`).
- `src/lib/labels.ts`: `mergeLabels(defaults, overrides)` and `fillLabel(template, {name})` for `{max}`-style messages.
- `form/shared/fileValidation.ts` takes `messages`, so validation errors are translatable too. `allowedTypesLabel` is shared by the file and image upload hints.
- Wrappers (`FileUpload`, `ImageUpload`, `InputColor`, `PhoneInput`, `Select`, `MultiStepForm`, `Editor`, `InputPassword`) forward the new props; specs pin the forwarding.
- `components/strings.spec.ts` fails on bare template text or a literal `aria-label`, `title`, `alt` or `placeholder` (415 tests). One allowed: the example URL placeholder in the editor link popover.

File sizes (all four now within the 300-line rule as eslint counts it):
| File | Before | After | How |
|---|---:|---:|---|
| `BaseInputColor.vue` | 620 | 287 | `useColorField` (derived state), `ColorPalettePopover` (repeated 4 times), three variant components that read a provided context |
| `BaseImageUpload.vue` | 437 | 295 | `ImageUploadHorizontal`, `ImageUploadBlock`, `commitMedia`/`commitFile` helpers |
| `Combobox.vue` | 364 | 303 (300 without blank lines) | `useComboboxSelection`, `comboboxStyles.ts` |
| `BaseFileUpload.vue` | 317 | 264 | `FileUploadItem` |

Each split had a characterization spec first (`BaseInputColor.spec.ts` 20 tests, `BaseImageUpload.spec.ts` 6, `Combobox.spec.ts` 8; the combobox one also passes on the original code). Mutation checks on the new specs: 8 of 8 caught, and every earlier label mutation caught after adding a missing test.

## A real bug found and fixed
`EditorToolbar` used the composed `Popover` (which renders only a `#trigger` slot) with `PopoverTrigger` nested inside, so **the link button never rendered**. It now uses `PopoverRoot`. `textLabels.spec.ts` opens the link popover.

## 4.4 Registry
`kit-planning/build-registry.mjs` writes `kit-planning/registry.json` from the import graph, resolved through the barrels. `--check` exits 1 on an unexpected app import.
- 115 items from 356 files: 68 components, 15 composables, 10 lib, 13 utils, 5 tokens, 2 types, 2 constants.
- Each item lists `files`, npm `dependencies`, `registryDependencies` (other items it needs) and `appDependencies`.
- 2 items are marked `appBound` on purpose, with a reason: `lib/api` (base url from the app env) and `composables/useUploadImage` (presigned upload for the starter backend).
- To get there: `createMediaValue` and friends moved to `composables/mediaValue.ts` (still re-exported from `useFormMedia`), and the shared `queryClient` moved to `config/queryClient.ts`.
- The registry is not a package or installer. It is the contract a later installer or generator reads.

## Found, not done
- `form/shared/mediaDisplay.ts` has a hard-coded fallback file name `'File'`.
- `BaseInfiniteScrollSelect` does not forward `clearLabel` and `removeLabel` to its combobox.
- Toast titles and `router/offline.ts` text are still English (starter code, not kit components).
- `TablePagination` still uses vue-i18n, which option B says kit components should not need. Moving it to labels is a small follow-up.
- `ExampleCard`'s `'Code'` header is docs-only.
- Docs module: samples for labels, `setNotifier`, `defineEnv`, interceptors are not written yet (the query-client sample was corrected).
- Other starters were not touched, as agreed.
