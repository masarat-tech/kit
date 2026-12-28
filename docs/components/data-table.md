---
title: Data table
---

# Data table

Paginated and infinite-scroll tables over [TanStack Table](https://tanstack.com/table) and [TanStack Query](https://tanstack.com/query): server-side search, filters, sorting and pagination, with loading, empty, no-results and error states built in.

<Example name="data-table/Demo" align="start" />

Search, filter by status, sort by a column header, change the page size, and click a row. Every change is a new request to this site's pretend `GET /users`.

## Installation

<Install item="data-table" />

It brings the table parts, the pagination and the placeholders, and installs `[[vue:@tanstack/vue-table|react:@tanstack/react-table]]`. To load rows from an API, add the [[vue:composables|react:hooks]] (they install `[[vue:@tanstack/vue-query|react:@tanstack/react-query]]`):

<Install item="[[vue:composables|react:hooks]]/useDataTable [[vue:composables|react:hooks]]/useDataInfiniteScroll lib/queryClient" />

The tables need two things once, at startup: the query client, and how to reach your backend.

<!--vue-->
```ts
// src/main.ts
import { VueQueryPlugin } from '@tanstack/vue-query';
import { createQueryClient } from '@/lib/queryClient';
import { configureTable } from '@masarat-tech/kit-core/lib/table';

app.use(VueQueryPlugin, { queryClient: createQueryClient() });
configureTable({ fetcher: (endpoint, params) => api.get(endpoint, { params }).then((r) => r.data) });
```
<!--/vue-->
<!--react-->
```tsx
// src/main.tsx
import { QueryClientProvider } from '@tanstack/react-query';
import { createQueryClient } from '@/lib/queryClient';
import { configureTable } from '@masarat-tech/kit-core/lib/table';

configureTable({ fetcher: (endpoint, params) => api.get(endpoint, { params }).then((r) => r.data) });

createRoot(document.getElementById('root')!).render(
  <QueryClientProvider client={createQueryClient()}>
    <App />
  </QueryClientProvider>
);
```
<!--/react-->

If your backend's params or response differ from the default (`page`, `limit`, `{ data, meta }`), describe it once with a contract: see [Connecting your backend](/lib/backend).

## Usage

Three parts: the columns, the [[vue:composable|react:hook]] that fetches, and the `Table` that draws.

**Columns** are TanStack `ColumnDef`s. A `cell` can return text or render any component [[vue:with `h()`|react:as JSX]]; `meta.align` and `meta.width` set the cell's alignment and width; `enableSorting: false` turns off sorting for a column.

<!--vue-->
<<< @/examples/data-table/columns.ts
<!--/vue-->
<!--react-->
<<< @/examples/data-table/columns.react.tsx
<!--/react-->

**`useDataTable`** fetches the current page and keeps the table state (search, filters, sort, page, limit). [[vue:Everything it returns is reactive:|react:It re-renders the component when anything changes:]]

<!--vue-->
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
<!--/vue-->
<!--react-->
```ts
const table = useDataTable<User, { status?: string }>({
  endpoint: '/users',
  queryKey: ['users', 'list'],
  limit: 10,
});

table.setSearch('ann');              // debounced, goes back to page 1
table.setFilters({ status: 'active' });
table.sort({ sortKey: 'name', order: 'ASC' });
```
<!--/react-->

**`Table`** takes the rows and the state, and reports what the user does through [[vue:events|react:callbacks]]. Wire each one to the [[vue:composable|react:hook]] function of the same name, as in the example's **Code** tab.

## Examples

### Rows you already have

Without `pagination`, `Table` draws the rows it is given: no composable needed.

<Example name="data-table/Static" align="start" />

### States

The [[vue:composable|react:hook]] sets these from the response; `Table` shows the matching placeholder. The empty state tells "no data", "no search results" and "no results for these filters" apart, and the error state has a retry button (`[[vue:error-action|react:errorAction]]`).

<Example name="data-table/States" align="start" />

### Infinite scroll

`useDataInfiniteScroll` with `InfiniteScrollTable` loads the next page when the user scrolls to the end. Set a `[[vue:max-height|react:maxHeight]]` so the table scrolls inside itself.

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
  columns.actions((row) => [[vue:h(Button, { kind: 'ghost', testId: 'edit' }, () => 'Edit')|react:<Button kind="ghost" testId="edit">Edit</Button>]]),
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

- `[[vue:Table.vue|react:Table.tsx]]`: the frame, the states and the pagination footer.
- `[[vue:TableHead.vue|react:TableHead.tsx]]` and `[[vue:TableRow.vue|react:TableRow.tsx]]`: one header cell and one row (sorting arrows, alignment, clickable rows).
- `[[vue:TablePagination.vue|react:TablePagination.tsx]]`: page numbers when the backend reports totals; previous and next only when it does not.
- `columnMeta.ts`: what `meta` can hold. Add a field there (for example `sticky?: boolean`) and read it in `[[vue:TableHead.vue|react:TableHead.tsx]]` and `[[vue:TableRow.vue|react:TableRow.tsx]]`.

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
| `query` | Extra params sent as they are[[vue: (a ref or getter keeps them reactive)|react:]]. |
| `searchDebounce` | Milliseconds to wait after typing (500). |
| `contract`, `fetcher` | This table's own backend, instead of `configureTable`'s. |
| `extractData` | Where the rows are in the response, when the contract cannot say it. |
| `queryOptions` | Passed to `useQuery` (for example `enabled`). |

It returns the TanStack Query fields (`isLoading`, `isFetching`, `isError`, `refetch`…) plus `data`, `pagination`, `search`, [[vue:|react:`setSearch`, ]]`filters`, `setFilters`, `clearFilters`, `sort`, `goToPage`, `goToNext`, `goToPrev`, `changeLimit`, `isSearchEmpty`, `isFilteredEmpty` and `tableState`.

### Table

<!--vue-->
<Props file="data-table/Table.vue" />
<!--/vue-->
<!--react-->
<Props item="data-table" type="TableProps" />
<!--/react-->

### InfiniteScrollTable

<!--vue-->
<Props file="data-table/InfiniteScrollTable.vue" />
<!--/vue-->
<!--react-->
<Props item="data-table" type="InfiniteScrollTableProps" />
<!--/react-->
