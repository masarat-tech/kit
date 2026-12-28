---
title: useDataTable
---

# useDataTable

Fetches one page of a list with TanStack Query and keeps the table's state: search, filters, sort, page and page size. Pair it with [`Table`](/components/data-table), which shows the result.

## Installation

<Install item="[[vue:composables|react:hooks]]/useDataTable" />

It brings `[[vue:composables|react:hooks]]/useTableState`, `[[vue:composables|react:hooks]]/tableHelpers` and `lib/table`, and installs `[[vue:@tanstack/vue-query|react:@tanstack/react-query]]`. Set up [[vue:`VueQueryPlugin`|react:`QueryClientProvider`]] and `configureTable` once ([Connecting your backend](/lib/backend)).

## Usage

```ts
import { useDataTable } from '@/[[vue:composables|react:hooks]]';

interface UserFilters {
  status?: 'active' | 'invited';
  role?: string;
}

const table = useDataTable<User, UserFilters>({
  endpoint: '/users',
  queryKey: ['users', 'list'],
  limit: 20,
  initialSort: { sortKey: 'createdAt', order: 'DESC' },
});
```

Each change refetches with the new params, keeps the previous rows on screen meanwhile (`placeholderData`), and goes back to page 1 when the search, filters, sort or page size change:

```ts
[[vue:table.search.value = 'ann';             // waits 500 ms after the last key|react:table.setSearch('ann');                // waits 500 ms after the last key]]
table.setFilters({ status: 'active' }); // merges into the current filters
table.clearFilters();
table.sort({ sortKey: 'name', order: 'ASC' });
table.goToPage(3);
table.changeLimit(50);
```

## What it returns

| | |
| --- | --- |
| `data` | The rows of the current page. |
| `pagination` | Complete pagination for `Table` (`page`, `limit`, `total`, `totalPages`, `hasNext`, `hasPrev`, cursors), worked out from what the backend reports. `null` before the first response or with `paginationType: 'none'`. |
| `extraData` | The response's payload around the rows, for totals or summaries sent next to them. |
| `search`, [[vue:|react:`setSearch`, ]]`debouncedSearch`, `isDebouncing` | The search text, the value sent, and whether it is waiting. |
| `filters`, `setFilters`, `clearFilters`, `hasFilters`, `hasActiveFilters` | The filters. |
| `sortKey`, `order`, `sort` | The sort. |
| `page`, `cursor`, `itemsPerPage`, `goToPage`, `goToNext`, `goToPrev`, `changeLimit` | Paging. |
| `tableState`, `isEmpty`, `isSearchEmpty`, `isFilteredEmpty` | `loading`, `empty`, `search-empty`, `filtered-empty`, `error` or `success`, to tell "no data" from "no results". |
| `isLoading`, `isFetching`, `isError`, `error`, `refetch`… | Everything `useQuery` returns. |

## Options

| Option | |
| --- | --- |
| `endpoint`, `queryKey` | Required. The list URL and the cache key (the params are added to it). |
| `limit` | Page size (10). |
| `paginationType` | `offset`, `cursor` or `none`. |
| `initialSearch`, `initialFilters`, `initialSort` | Where it starts (from the URL, for example). |
| `query` | Extra params sent as they are[[vue:; a ref or getter keeps them reactive|react:]]. |
| `searchDebounce` | Milliseconds (500). |
| `contract`, `fetcher` | Another backend for this table only. |
| `extractData` | Picks the rows out of the response when the contract cannot. |
| `queryOptions` | Passed to `useQuery`: `enabled`, `staleTime`… |

### Keeping the state in the URL

`urlState: true` writes the page, limit, search, sort and filters to the address bar and reads them back on load, so a reload or a shared link shows the same table. It uses the History API, so it works with any router (`replaceState` keeps the router's own state); pass `{ prefix, include, adapter }` instead of `true` to name the params (`prefix` for two tables on one page), pick what is saved, or plug in your router. The URL wins over `initial*`.

```ts
const table = useDataTable({ endpoint: '/orders', queryKey: ['orders'], urlState: true });
```

A filter that holds an id from a paginated select (`Field.InfiniteScrollSelect`) needs the chosen item too, or the select would be empty when the id is not on the first page. Save it with `setSelection` and give it back as `[[vue:initial-options|react:initialOptions]]`:

<!--vue-->
```vue
<Field.InfiniteScrollSelect
  :initial-options="table.selections.value.company"
  @selected="(option) => table.setSelection('company', option)"
  …
/>
```
<!--/vue-->
<!--react-->
```tsx
<Field.InfiniteScrollSelect
  initialOptions={table.selectionOf('company')}
  onSelected={(option) => table.setSelection('company', option)}
  …
/>
```
<!--/react-->

The selected objects are packed with [lz-string](https://github.com/pieroxy/lz-string) into one `s` param, and a link with a damaged or oversized value is ignored instead of breaking the page. This is the `lib/queryState` core item, which comes from `@masarat-tech/kit-core`.

`useTableState` is the state part alone (no fetching), for a table whose data comes from elsewhere.
