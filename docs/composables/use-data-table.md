---
title: useDataTable
---

# useDataTable

Fetches one page of a list with TanStack Query and keeps the table's state: search, filters, sort, page and page size. Pair it with [`Table`](/components/data-table), which shows the result.

## Installation

<Install item="composables/useDataTable" />

It brings `composables/useTableState`, `composables/tableHelpers` and `lib/table`, and installs `@tanstack/vue-query`. Set up `VueQueryPlugin` and `configureTable` once ([Connecting your backend](/lib/backend)).

## Usage

```ts
import { useDataTable } from '@/composables';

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
table.search.value = 'ann';             // waits 500 ms after the last key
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
| `search`, `debouncedSearch`, `isDebouncing` | The search text, the value sent, and whether it is waiting. |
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
| `query` | Extra params sent as they are; a ref or getter keeps them reactive. |
| `searchDebounce` | Milliseconds (500). |
| `contract`, `fetcher` | Another backend for this table only. |
| `extractData` | Picks the rows out of the response when the contract cannot. |
| `queryOptions` | Passed to `useQuery`: `enabled`, `staleTime`… |

To keep the state in the URL (so a reload or a shared link keeps the page and filters), start from `route.query` with `initial*` and write changes back with `router.replace`.

`useTableState` is the state part alone (no fetching), for a table whose data comes from elsewhere.
