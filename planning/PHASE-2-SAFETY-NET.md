# Phase 2 report: characterization specs (`vue-starter-project`)

Goal: pin the current behavior of the code that Phase 3 will split, so the refactor can be checked.
Result: 19 spec files, 214 tests, all passing (was 4 files, 21 tests). Type-check: 0 errors. Lint: 0 errors. `vite build` passes.
The new specs and the import changes in section 'Import cycles' are uncommitted.

| Spec | Tests | Pins |
|---|---:|---|
| `composables/useTableState.spec.ts` | 33 | Defaults; the wire format of `baseParams` (`filters[key]`, `flatFilters`, kept `false`/`0`, dropped null/empty, sort, page vs cursor vs none); debounce; page reset rules; `hasSearch`, `hasFilters`, `hasActiveFilters` |
| `composables/useDataQueries.spec.ts` | 14 | One shared case table run against both `useDataTable` and `useDataInfiniteScroll`: loading, success, empty, search-empty, filtered-empty (filters beat search), error, request params, cursor request |
| `composables/useDataTable.spec.ts` | 9 | `goToNext`, `goToPrev`, `goToPage`, `changeLimit`; offset and cursor navigation; no-op before the first response |
| `composables/useDataInfiniteScroll.spec.ts` | 4 | `fetchNextPage`, `hasMore`, first-page meta, cursor paging, `extractData` |
| `utils/apiError.spec.ts` | 23 | `getApiError`, `getApiErrorMessage`, `getApiFieldErrors` (covers the private `flattenErrors`: nesting, arrays, bracket aliases, skipped top-level `message`), `applyApiErrorToForm` |
| `stores/permissions.spec.ts` | 7 | `can()`: single and list, `or` and `and`, empty list, malformed strings |
| `utils/formatter.spec.ts` | 39 | Currency, number, percentage, list, date, file size, subscript zeros, plain decimals, em-dash for empties |
| `constants/file-upload.spec.ts` | 9 | `getFileExtension`, `isImageMimeType`, `isImageExtension` |
| `lib/api/client.spec.ts` | 13 | Request headers and bearer token; 401 (clear auth, login), 403, 500, other statuses; offline vs online network failure; 419 refresh: retry once, shared refresh for concurrent requests, no token after refresh, stale token, no second retry |
| `composables/useNetwork.spec.ts` | 13 | `handleOffline` (redirect, saved path, explicit path, event argument, already on the page, error pages not saved), `handleOnline` (saved path, redirect query wins, dashboard fallback), `tryAgain` |
| `utils/toast.spec.ts` | 9 | Variant to sonner method, titles and bodies, defaults for empty strings, click action, icon |
| `config/env.spec.ts` | 7 | Validated config, defaults, devtools flag parsing, throws on missing URL or unknown environment |
| `lib/query-client.spec.ts` | 4 | Defaults; the locale is part of the cache key hash |
| `lib/yup/locale.spec.ts` | 4 | Yup messages come from i18n, with label or path, limits, and follow the active locale |
| `composables/useUploadImage.spec.ts` | 5 | Empty files, presign then upload with each file's content type, url count mismatch, backend message, generic message |
| `tests/composableHarness.ts` | helper | `setupComposable`, `serve` (MSW), `nextEndpoint`, `waitFor`, `lastUrl` |

## Checks that the specs can fail
Each of these was broken temporarily and caught, then restored (tracked files are clean):
- First batch: `goToNext` without the `hasNextPage` guard (2 failures); `filters[key]` renamed (2); top-level `message` skip removed (1); `can()` `or` changed to `every` (1); `isFilteredEmpty` ignoring filters in `useDataInfiniteScroll` (2).
- Second batch: 403 pointing at the server-error page (1); `/access-denied` no longer excluded from the saved path (1); warn using the info method (2); env default changed (1); locale removed from the cache key hash (1); presigned url count check removed (1); required message key changed (2).
- Not mutation-checked: removing the `_retry` guard in `client.ts`. That mutation makes the client retry forever, so the run hangs instead of failing. It still proves the guard matters, but treat the "does not retry" spec as hang-prone if the guard is ever removed.

## Findings recorded by the specs
- `permissions` store returns hard-coded `{ admin: ['list'] }`, while the global type uses `admins`. The spec needs casts. This is the "stub auth" item from the handoff (finding 11).
- Both data composables derive the same state from the same four lines. The shared case table is the contract for the Phase 3 controller.
- `getFileExtension` was not pinned for URLs without a file extension (`https://x.com/file` is likely wrong, because the host contains a dot). Not tested, to avoid enshrining a defect; check it in Phase 3.

## New findings from the second batch
- **Token refresh gap (client.ts).** The shipped `getRefreshToken` is a stub that changes nothing. A stale token still counts as "refreshed": the request is retried with the same token, fails with 419 again, and the user is not logged out. The "no valid token" path only runs when there is no token at all. Pinned in `client.spec.ts`.
- **`stores/auth.ts`** also hard-codes `isAuthenticated: true`, so the auth guard never redirects. Still true; not covered by a spec.
- Policy in `client.ts` (401, 403, 500, 419, offline) is now fully pinned, so the Phase 3 handlers have a test to keep green.

## Import cycles
Detector: `scratchpad/cycles.mjs` (static, non-type imports; the repo has no cycle tool and I did not add a dependency).

Done (8 files, import paths only): `lib/api/table.ts` takes its type from `@/composables/types`; `authGuard.ts`, `InfiniteScroll.vue`, `BaseInfiniteScrollSelect.vue`, `TextAreaWithMedia.vue`, `BaseFileUpload.vue`, `Image.vue` import their composable directly instead of through the `@/composables` barrel; `utils/toast.ts` imports `Icon` directly instead of through the `@/components` barrel.

Result: files in the cyclic group outside `components/` and `modules/` went from 17 to 13.

Remaining, and why:
- **Router singleton hub:** `router/index` imports the guards, the guards import `stores/auth`, and `stores/auth`, `lib/api/client.ts`, `useNetwork.ts` and `useAuthRedirect.ts` import `router`. This needs the Phase 3 seams (client handlers, a redirect handler for the auth store, a router port for `useNetwork`), not more import shuffling.
- **Component barrels:** about 94 component files import siblings through `@/components`. This follows the repo's own "use the barrel" convention and is harmless at runtime, so I left it. If a cycle lint is added later, exclude it or change the convention first.

## Not covered yet
`useCan`, `useFormMedia`, `useDarkTheme`, `useAuthRedirect`, `useVirtualScroll`, `stores/auth.ts`, `lib/api/endpoints.ts`, component specs. None of these is split first in Phase 3.
