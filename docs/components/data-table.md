---
title: Data table
---

# Data table

Paginated and infinite-scroll tables over [TanStack Table](https://tanstack.com/table) and [TanStack Query](https://tanstack.com/query): server-side search, filters, sorting and pagination, with loading, empty, no-results and error states built in.

<Example name="data-table/Demo" align="start" />

Search, filter by status, sort by a column header, change the page size, and click a row. Every change is a new request to this site's pretend `GET /users`.

## Installation

<Install item="data-table" />

It brings the table parts, the pagination and the placeholders, and installs `@tanstack/vue-table`. To load rows from an API, add the composables (they install `@tanstack/vue-query`):

<Install item="composables/useDataTable composables/useDataInfiniteScroll lib/queryClient" />

The tables need two things once, at startup: the query client, and how to reach your backend.

```ts
// src/main.ts
import { VueQueryPlugin } from '@tanstack/vue-query';
import { createQueryClient } from '@/lib/queryClient';
import { configureTable } from '@masarat-tech/kit-core/lib/table';

app.use(VueQueryPlugin, { queryClient: createQueryClient() });
configureTable({ fetcher: (endpoint, params) => api.get(endpoint, { params }).then((r) => r.data) });
```

If your backend's params or response differ from the default (`page`, `limit`, `{ data, meta }`), describe it once with a contract: see [Connecting your backend](/lib/backend).

## Usage

Three parts: the columns, the composable that fetches, and the `Table` that draws.

**Columns** are TanStack `ColumnDef`s. A `cell` can return text or render any component with `h()`; `meta.align` and `meta.width` set the cell's alignment and width; `enableSorting: false` turns off sorting for a column.

<<< @/examples/data-table/columns.ts

**`useDataTable`** fetches the current page and keeps the table state (search, filters, sort, page, limit). Everything it returns is reactive:

```ts
const table = useDataTable<User, { status?: string }>({
  endpoint: '/users',
  queryKey: ['users', 'list'],
  limit: 10,
});

table.search.value = 'ann';          // debounced, goes back to page 1
table.setFilters({ status: 'active' });
table.sort({ sortKey: 'name', order: 'ASC' });
```

**`Table`** takes the rows and the state, and reports what the user does through events. Wire each event to the composable function of the same name, as in the example's **Code** tab.

## Examples

### Rows you already have

Without `pagination`, `Table` draws the rows it is given: no composable needed.

<Example name="data-table/Static" align="start" />

### States

The composable sets these from the response; `Table` shows the matching placeholder. The empty state tells "no data", "no search results" and "no results for these filters" apart, and the error state has a retry button (`error-action`).

<Example name="data-table/States" align="start" />

### Infinite scroll

`useDataInfiniteScroll` with `InfiniteScrollTable` loads the next page when the user scrolls to the end. Set a `max-height` so the table scrolls inside itself.

<Example name="data-table/Infinite" align="start" />

## Column helpers

`columns` is one object with a builder for each cell tables usually show, so a column is one line and every value is formatted with [`@/utils/format`](/utils/format):

```ts
import { columns } from '@/components';

const customerColumns = [
  columns.id('ID'),
  columns.avatar('name', 'Customer', { logo: (row) => row.logo }),
  columns.truncated('about', 'About'),
  columns.currency('total', () => t('orders.total'), { format: { currency: 'EUR' } }),
  columns.date('createdAt', 'Created', { mode: 'relative' }),
  columns.badge('status', 'Status', { variants: { ACTIVE: 'success', BLOCKED: 'danger' } }),
  columns.actions((row) => h(Button, { kind: 'ghost', testId: 'edit' }, () => 'Edit')),
];
```

Every builder is `(source, header, options?)`:

- `source` is a key of the row, or `{ id, value: (row) => … }` for a nested or derived value.
- `header` is text, or a function so a translated title follows the language.
- `options` always has `class`, `fallback` (what an empty value shows, `—` by default), `align`, `width`, `sortable` and `column` (any TanStack column field, which wins). Each builder adds its own, such as `format` for numbers and dates or `variants` for badges.

| Builder | Shows |
| --- | --- |
| `id` | `#123` (`prefix`, `key`) |
| `text`, `truncated`, `copy` | The value; one line with the full text on hover; with a copy button |
| `avatar`, `image` | A logo or letters with the name; a picture |
| `number`, `currency`, `percentage`, `fileSize` | The value formatted for the locale |
| `date` | A date, date and time, time, month, or `relative` |
| `boolean`, `badge` | A tick or cross; a coloured pill from the value |
| `phone`, `email`, `link` | `tel:` and `mailto:` links; a web address (only `http` and `https` become links) |
| `list` | The first item and `+N` |
| `custom`, `actions` | Your own cell for the row; a last column for buttons |

## Text

Placeholder and pagination texts are in `labels` (`noResultsTitle`, `noSearchResults`, `noFilterResults`, `rowsPerPage`, `previous`, `next`, `errorTitle`, `retry`…), with English defaults.

## Customizing

The folder `src/components/data-table/`:

- `Table.vue`: the frame, the states and the pagination footer.
- `TableHead.vue` and `TableRow.vue`: one header cell and one row (sorting arrows, alignment, clickable rows).
- `TablePagination.vue`: page numbers when the backend reports totals; previous and next only when it does not.
- `columnMeta.ts`: what `meta` can hold. Add a field there (for example `sticky?: boolean`) and read it in `TableHead.vue` and `TableRow.vue`.

The table markup itself (`<table>`, `<tr>`…) is [ui/table](/components/table).

## API

### useDataTable

| Option | |
| --- | --- |
| `endpoint` | The list URL. |
| `queryKey` | The TanStack Query key; the request params are added to it. |
| `limit` | Rows per page (10). |
| `paginationType` | `offset` (numbered pages), `cursor`, or `none` (one page). |
| `initialSearch`, `initialFilters`, `initialSort` | The starting state. |
| `query` | Extra params sent as they are (a ref or getter keeps them reactive). |
| `searchDebounce` | Milliseconds to wait after typing (500). |
| `contract`, `fetcher` | This table's own backend, instead of `configureTable`'s. |
| `extractData` | Where the rows are in the response, when the contract cannot say it. |
| `queryOptions` | Passed to `useQuery` (for example `enabled`). |

It returns the TanStack Query fields (`isLoading`, `isFetching`, `isError`, `refetch`…) plus `data`, `pagination`, `search`, `filters`, `setFilters`, `clearFilters`, `sort`, `goToPage`, `goToNext`, `goToPrev`, `changeLimit`, `isSearchEmpty`, `isFilteredEmpty` and `tableState`.

### Table

<Props file="data-table/Table.vue" />

### InfiniteScrollTable

<Props file="data-table/InfiniteScrollTable.vue" />
