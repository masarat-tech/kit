# Phase 3, slice 1: the table stack split (`vue-starter-project`)

Result: `useDataTable` and `useDataInfiniteScroll` are now thin TanStack bindings over a pure core.
All 214 specs written before the change pass **without any edits to them**. Plus 39 new specs.
Totals (after the follow-up below): 25 spec files, 264 tests. Type-check: 0 errors. Lint: 0 errors, 96 warnings (unchanged). `vite build` passes.
Everything is uncommitted.

## The three parts

| Part | File | Depends on | Swap it to change |
|---|---|---|---|
| Core (pure) | `src/lib/table/types.ts`, `derive.ts`, `envelopeContract.ts` | nothing | (this is what stays) |
| Controller (headless, Vue only) | `src/composables/useTableController.ts` | `vue`, the core | the data source |
| Bindings (copy-in) | `useDataTable.ts`, `useDataInfiniteScroll.ts` | TanStack Query, the shared Axios `fetchTableData` | the query library |

Two ports are injected through the options, both optional:

- `fetcher: (endpoint, params) => Promise<unknown>` is the transport. Default: `fetchTableData` (the shared Axios client).
- `contract: TableContract` is the backend dialect. `toParams(state)` builds the request params; `fromResponse(raw, extractItems?)` returns a `TablePage` (`items`, `pagination`, plus the backend's own `meta` and `payload`). Default: `createEnvelopeContract({ flatFilters })`, which reproduces the starter's current wire format exactly (`filters[key]`, `sortKey`, `ASC` or `DESC`, `page`, `cursor`, `limit`; `{ data, meta }` responses; both offset and cursor meta).

What moved out of the bindings:
- The derived state (`tableState`, `isEmpty`, `isSearchEmpty`, `isFilteredEmpty`), which was duplicated in both composables, is now `deriveTableStatus` (pure) and `useTableController`.
- `goToNext`, `goToPrev`, `goToPage`, `changeLimit` live in the controller.
- The wire format that `useTableState.baseParams` hard-coded now lives in the contract. `useTableState` builds a `TableQueryState` snapshot and asks the contract for the params; it also exposes `buildParams(overrides)`, which the infinite list uses to ask for a specific page or cursor.

Public API is unchanged: components still call `useDataInfiniteScroll` with the same options and read the same fields. `TableParams` and `DataTableState` moved into `lib/table` and are re-exported from `composables/types`. `lib/api/table.ts` now imports its type from `lib/table`, so `lib/` no longer imports `composables/`.

## Second implementations (each port proved twice)

| Port | First implementation | Second implementation, in specs |
|---|---|---|
| Source (controller input) | TanStack Query | A plain-array source made of refs (`useTableController.spec.ts`) |
| `fetcher` | Axios (`fetchTableData`) | `fetch` (`useDataQueries.ports.spec.ts`) |
| `contract` | Envelope (`{ data, meta }`) | A different dialect: `q`, `per_page`, `p` params and `{ results, page, hasMore }` responses, used through both bindings |

## New specs

| Spec | Tests |
|---|---:|
| `lib/table/derive.spec.ts` (pure state derivation) | 9 |
| `lib/table/envelopeContract.spec.ts` (params and response normalization) | 10 |
| `lib/table/purity.spec.ts` (core may not import Vue, TanStack, Axios, Pinia, i18n, validation, or `@/`) | 5 |
| `composables/useTableController.spec.ts` (plain-array source) | 10 |
| `composables/useDataQueries.ports.spec.ts` (fetch fetcher, custom contract) | 5 |

Mutation checks (broken temporarily, caught, restored): ignoring the `fetcher` option in each binding (1 failure each); ignoring the `contract` option (1); infinite paging ignoring `hasNext` (2); `goToNext` ignoring `hasNext` (2); removing the success branch in `deriveTableStatus` (1); dropping the next cursor in the contract (1); adding a `vue` import to the core (1, caught by the purity spec).
The fetcher specs first passed even when the option was ignored, because MSW intercepts Axios too. They now assert the injected fetcher was called.

## Behavior notes
- `useDataInfiniteScroll` computes the next page as `page + 1` only when the contract reports both `hasNext` and a page number. The old code did `meta.currentPage + 1` whenever `hasNextPage` was set, which gave `NaN` if the meta had no page. This only differs for a malformed meta.
- Infinite cursor requests now omit `cursor` instead of sending `cursor: undefined`; on the wire the two were already identical because `fetchTableData` drops undefined values.
- `TablePage.meta` still carries the backend's own meta, because `Table.vue` reads it directly. When `Table.vue` takes normalized pagination (Phase 4), `meta` can go.

## Known limits
- `useDataTable` and `useDataInfiniteScroll` are still TanStack-only. A SWR or plain binding is a new file of about 40 lines using `useTableState`, `useTableController` and the contract; none exists yet, by design (Phase 2 rule: don't publish adapters you don't need yet).
- The docs module (`modules/doc/composables/useDataTable`, `useInfinteScroll`) does not mention `fetcher` or `contract` yet.
- The router-singleton import cycle is untouched; it is the next slice (client handlers, auth store redirect handler, router port in `useNetwork`).
- Several files are 300+ lines in the repo and were not touched here (see `PHASE-0-REPORT.md` section 4).

## Next slices, in order
1. **Client handlers:** `client.ts` takes `onUnauthorized`, `onForbidden`, `onServerError`, `onOffline` and `onTokenExpired` instead of importing the router and auth store. Pinned by `client.spec.ts`. Breaks the router cycle.
2. **Notifier and `apiError`:** a notifier port for `utils/toast.ts`; `flattenErrors` becomes exported and pure, with the Axios check as a separate extractor.
3. **Factories instead of import-time work:** `defineEnv(schema, source)`, `createQueryClient({ keyScope })`, `setupYupLocale(t)`.
4. **Generics instead of ambient types:** `Meta`, `CursorMeta`, `ApiResponse` and the paginated responses.
5. **`useMultiStepForm`:** split under 300 lines and decide the validation port (Yup first).

## Follow-up: a backend that shares none of our param names or response shape

Question: what if the backend uses `perPage`, `pageNum` or other names, and returns no `meta`? The data layer already handled it (the contract owns every param name and the response shape). Two gaps were found and closed.

1. **`limit` was always sent.** `TableParams.limit` was required, so every contract had to return it. It is now optional. A contract that sends only `size` and `after` sends nothing else (the end-to-end spec asserts that `limit` and `page` are absent from the request). The three docs mock APIs that read `params.limit` as a number now default it to 10.
2. **The `Table` pagination UI read our `Meta` shape.** `TablePagination.vue` inspected `nextCursor`, `hasNextPage`, `totalItems`, `itemsPerPage` and `limit` directly, so a contract that returned no meta got no page buttons. Now:
   - `TablePagination` (the type) also carries `limit` and `kind` (`'offset'` for numbered pages, `'cursor'` for previous and next only).
   - `normalizeEnvelopeMeta(meta)` in `lib/table` reduces the starter's `Meta` or `CursorMeta` to that shape. The envelope contract uses it, and so does the table as a fallback.
   - `Table.vue` and `TablePagination.vue` take a `pagination` prop. It wins over `meta`; `meta` still works when `pagination` is not given, so existing callers are unchanged.
   - `useDataTable` and `useDataInfiniteScroll` expose `pagination` next to `meta`. Callers can write `<Table :pagination="pagination" ...>`.

New specs (12): `Table.spec.ts` (cursor and offset pagination from the normalized prop, no controls when there is nothing to page, `meta` fallback, `pagination` wins over `meta`) and an end-to-end case that mounts `Table` with `useDataTable`, a `fetch` fetcher and a cursor contract using `size`, `after`, `{ rows, next, prev }` and no meta. It asserts the rows render, the next and previous buttons follow the backend, paging sends `after=c2`, and `limit` and `page` never appear in the request. Also normalizer specs and an infinite-scroll `pagination` spec.
Mutation checks: ignoring the `pagination` prop (5 failures), hard-coding the limit (3), forcing `kind` to offset (1), `useDataTable` not exposing `pagination` (1), `useDataInfiniteScroll` not exposing it (1, after adding the missing spec).

Remaining caveat: the contract must set `kind: 'cursor'` itself to get previous and next only. Without it the table treats the pagination as offset and renders numbered pages from `page`, `total` and `limit`.
`TablePage.meta` is now optional in practice: nothing in the starter reads it except callers that still pass `meta`. It can be removed once docs and callers use `pagination`.
