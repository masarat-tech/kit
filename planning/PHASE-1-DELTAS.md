# Phase 1 report: reconciling the four starters

Inputs: `delta.csv` (one row per diverged file, with class and note), produced by `classify-deltas.mjs` from a best-match diff of each diverged file in `PHASE-0-REPORT.md`. Imports, exports and whitespace are ignored in the diffs. Showcase (`modules/doc`) is excluded.

All four repos are clean (no uncommitted changes), and the last five commits are the same changes synced across all four (2026-10-29 to 2026-11-05). The sync doc works. So commit dates cannot tell you which side is "ahead" for a diverged file, and each file was classified by what the difference is.

## 1. Totals

| Class | Nuxt | DDD | Monorepo | Meaning |
|---|---:|---:|---:|---|
| framework-adapter | 25 | 0 | 0 | Legitimate Nuxt difference; becomes an adapter in the kit |
| layout | 0 | 9 | 13 | Same code under another layout; the generator handles it |
| app-data | 0 | 4 | 0 | Route names, copy text; app-owned |
| cosmetic-or-import-only | 5 | 22 | 14 | Formatting, auto-imports, import or export lines only |
| monorepo-seam-prototype | 0 | 0 | 31 | The monorepo already extracted a seam; design input for the kit |
| bug-in-base | 4 | 4 | not classified | The base has a defect the target already fixed |
| backport-strictness | 9 | 0 | 0 | Fixes forced by `noUncheckedIndexedAccess`, which the base lacks |
| backport-improvement | 2 | 1 | 4 | A target improvement the base should adopt |
| drift-decide | 2 | 0 | 0 | Needs a decision |
| needs-review | 2 | 3 | 16 | Not classified; each is small except 2 (see section 6) |
| **Total diverged** | **49** | **44** | **78** | |

Reading: the Nuxt fork is about half framework (25 of 49), and the rest is things the base should fix. DDD is almost entirely layout and imports (35 of 44). The monorepo is mostly seams (31 of 78), which is the most useful finding.

## 2. Defects in the base

These are corrected in at least one other repo and still exist in `vue-starter-project`.

1. **Missing images (4 files in Nuxt and DDD).** `EmptyPlaceholder.vue` defaults to `no-search-results.png`, `Table.vue` and `InfiniteScrollTable.vue` pass it, and `TableErrorState.vue` uses `something-went-wrong.png`. Neither file exists in any of the four repos (searched the whole tree). `getImagePath` returns an empty string for a missing file, so these empty states render with no image. Nuxt and DDD use an icon instead (and `internal-server-error.png` for the error state, which exists). The base introduced this on 2026-10-12 (commit `fb28f34`).
2. **`noUncheckedIndexedAccess` is off in the base, DDD and monorepo.** Nuxt 4 turns it on, and 9 files needed fixes: `formatter.ts`, `useUploadImage.ts`, `useMultiStepForm.ts`, `BasePhoneInput.vue`, `file-upload.ts`, `ChartLegend.vue`, `useInPageEyeDropper.ts`, `permissions.ts`, and `Combobox.vue` (probably). Each is a real latent bug, such as an unchecked `presignedUrls[index]` passed to `axios.put`.
3. **`TablePagination.vue` in the base** has English "Previous" and "Next" and physical classes (`mr-1`, `ml-1`). The monorepo version uses `t('common.previous')` and `me-1 rtl:rotate-180`. This breaks two of the project's own rules (no hard-coded strings; RTL-first).
4. **Duplicate `formatFileSize`.** The base defines it in `constants/file-upload.ts` and `utils/formatter.ts`. Nuxt and the monorepo both removed the constants copy.
5. **The base reads `navigator`, `sessionStorage` or `window` at import time** in `useNetwork.ts` and `utils/device.ts`. Three repos independently added guards: Nuxt (`useNetwork`), DDD (`useNetwork`) and the monorepo (`useNetwork`, `device.ts`). The base is the outlier.
6. **Smaller:** `useDataInfiniteScroll.ts` has two `as unknown as TableParams` casts the monorepo removed (not yet fixed).

## 3. Changes three repos made on their own

When two or more repos make the same change independently, it is a strong signal for a seam.

| Change | Repos | Becomes |
|---|---|---|
| `useNetwork` guarded against SSR and no longer reads the router singleton | Nuxt, DDD, monorepo | `useNetwork({ onOffline, redirect })` with a router port |
| Theme state behind an injection key, with a provider function | Nuxt, monorepo | `useDarkTheme` plus `provideTheme`, storage injected |
| Yup locale without a global `i18n.global` import | Nuxt, monorepo | `setupYupLocale(t)` |
| `formatFileSize` removed from constants | Nuxt, monorepo | Single copy in `utils/formatter.ts` |
| `useAuthRedirect` takes a fallback path or route instead of a fixed route | Nuxt, monorepo (DDD only changes the route name, which is app data) | A `redirect` port |
| Empty and error placeholders replaced the missing PNGs | Nuxt, DDD | Bug fix in the base |

## 4. Seams the monorepo has already prototyped

These are already in `vue-monorepo-starter-project`, so the kit can lift the design instead of inventing one. Reading them in detail belongs to Phase 3.

| Seam | Where in the monorepo | Port it maps to |
|---|---|---|
| `getApiClient()` with an **ofetch** implementation | `packages/core/src/lib/api/client.ts` | `fetcher`: a second fetcher implementation already exists |
| `isFetchError` beside the Axios check | `utils/apiError.ts` | `errorExtractor` |
| `setQueryClientLocale(resolver)` and a per-request client factory | `lib/query-client.ts` | `createQueryClient({ keyScope })` |
| `registerToastComponents({ CustomToast, Icon })` | `utils/toast.ts` | `notifier` |
| `testId` props with defaults (`ui-data-table`, `ui-tooltip`, ...) | `Table`, `PageWrapper`, `StatusBadge`, `Tooltip`, `EntityAvatar`, `CopyText`, `FormDialog`, `ConfirmDialog` | Injected `TEST_IDS` |
| `Tabs` takes a `can` function, no store import | `components/Tabs.vue` | `can` port |
| `ErrorBoundary` has no env import | `components/ErrorBoundary.vue` | Props instead of env |
| Error pages take `homeRoute` | `pages/errors/*` | Props instead of app routes |
| `setNetworkRouter` | `composables/useNetwork.ts` | Router port |
| Router factory, `base-routes`, guards | `router/*` | App-owned wiring |
| `parseDotNotation` moved out of the permissions store | `stores/permissions.ts` | Pure `can()` in core |
| `useUploadImage(endpoint)` | `composables/useUploadImage.ts` | `endpoint` plus `fetcher` ports |
| Env adapters `vite.ts` and `nuxt.ts` (zod) | `env/*` | `defineEnv(schema, source)` |

Two caveats. First, the monorepo uses **zod for env** and **Yup for forms**, so validation is already mixed. Second, its seams are partial: for example `TablePagination` uses `useI18n` directly, so i18n is not yet optional there.

## 5. What the Nuxt adapter must own

The 25 framework-adapter files fall into five groups, which defines the Nuxt adapter's scope (layer F):

| Group | Files |
|---|---|
| Config and env | `config/env.ts`, `types/env.d.ts` (runtimeConfig instead of `import.meta.env`) |
| Auth and redirect | `stores/auth.ts` (`useCookie` so tokens exist on the server), `useAuthRedirect.ts`, `lib/api/client.ts` (`navigateTo`) |
| Theme and locale | `useDarkTheme.ts`, `constants/theme.ts`, `LanguageSwitcher.vue`, `locales/*` (`@nuxtjs/i18n`) |
| Shell and routing | `App.vue`, `router/index.ts`, `router/paths.ts`, `Sidebar.vue`, `Image.vue` (`NuxtImg`) |
| Pages and demos | `modules/dashboard/*`, `modules/starter/*` |

If the seams from section 4 exist, the first three groups shrink to a small adapter file that supplies the port implementations. Shell and routing remain Nuxt-specific.

## 6. Open items

- **21 files are not classified.** They are small, except `ddd lib/api/client.ts` (63 changed lines), which matters because the client is a central seam. The rest are 1 to 19 lines each. `mono stores/auth.ts` and `mono useNetwork.ts` are classified as seams from a partial read, so treat those two as provisional. They are marked `needs-review` in `delta.csv`.
- **Monorepo defects.** The monorepo's own copies of the missing-image files were not classified, so I cannot say if it has the same defect.
- **Two decisions are needed** (`drift-decide`): Nuxt adds named `secondary` and `outline` Button variants, which the base lacks. Nuxt also makes `testId` optional on `Button` (default `btn`), as the monorepo does elsewhere.
- **Best-match diffs can pair the wrong files** when names repeat (`index.ts`, `types.ts`, `locales/*.json`). Those rows are marked in the notes.
- **Not compared:** monorepo `apps/website` and `apps/domain-driven`, and the showcase module.
- **Direction by date is unusable** here, since commits are synced. Class labels came from reading the diffs, and some I only sized (see notes).

## 7. Backlog for the base (feeds Phase 2 and 3)

Do these in `vue-starter-project` first, then sync them to the others with the existing sync doc.

1. Fix the four missing-image references (use an icon, or add the images).
2. Turn on `noUncheckedIndexedAccess` and apply the 9 fixes.
3. Move `TablePagination` strings to `t()` and fix `mr-1` and `ml-1`.
4. Remove the duplicate `formatFileSize`.
5. Guard `useNetwork` and `utils/device.ts` against SSR.

Items 1 to 5 do not need the kit. They remove most of the base-versus-Nuxt divergence on their own, so they are good first slices.

## 8. Status after the first fix slice (2026-11-09, `vue-starter-project`)

Done, uncommitted: items 1 to 5 above. Decisions: base stays the single source of truth, so the Nuxt Button variants and optional `testId` are **not** adopted; the typed `Field` registry is **not** needed in the base (Nuxt registers `Field` globally, which is why it needed the interface).

Corrections found while fixing:
- `noUncheckedIndexedAccess` produced 25 errors in 9 files, not 9 files from Nuxt's list: `Combobox.vue` was not affected (its Nuxt change is not strictness), and `VirtualScrollExample.vue` was affected (it is not in Nuxt's diff list).
- The two `formatFileSize` copies behaved differently (the constants copy used 1024 and one decimal; `utils/formatter.ts` uses base 1000 and two decimals). The remaining one is the utils copy, so file-size labels in upload fields change, for example "1.5 MB" becomes "1.50 MB".
- Not fixed: `useNetwork` still imports the router singleton at import time (Phase 3 seam), and `BasePhoneInput.vue` still has a physical `border-r`.
