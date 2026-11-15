# Tables and your backend

A table needs to know two things about your backend, and nothing else:

- **The fetcher**: how to send a request (`axios`, `ofetch`, `fetch`, GraphQL...).
- **The contract**: which query parameters to send and how to read the response.

```ts
import { configureTable, createEnvelopeContract } from '@/lib/table';

configureTable({ contract: createEnvelopeContract(), fetcher: fetchTableData });
```

## The fetcher

A function `(endpoint, params) => Promise<unknown>`. It sends the request and returns the parsed body.

```ts
import { ofetch } from 'ofetch';
const http = ofetch.create({ baseURL: import.meta.env.VITE_API_URL });

export const tableFetcher: TableFetcher = (endpoint, params) => http(endpoint, { query: params });
```

## The contract

### Preset: envelope

`createEnvelopeContract()` fits backends that answer `{ data: [...], meta: { currentPage, totalItems, ... } }`, which is what the starter's backend does.

### Your own: `createContract`

Describe the request names and the response shape. This is a Django REST backend (`?q=&per_page=&page=&ordering=-name`, answering `{ count, next, previous, results }`):

```ts
export const tableContract = createContract({
  request: {
    search: 'q',
    limit: 'per_page',
    filters: 'flat',
    sortKey: false,
    order: false,
    extra: (state) =>
      state.sortKey ? { ordering: state.order === 'DESC' ? `-${state.sortKey}` : state.sortKey } : {},
  },
  response: { items: 'results', total: 'count', hasNext: 'next', hasPrev: 'previous' },
});
```

Setting a request key to `false` stops the kit sending that parameter. Use `extra` for anything computed from the table state.

### Fully custom

`TableContract` is a plain interface (`toParams`, and a response reader). Implement it when neither helper fits.

## Labels

Texts the table shows (empty state, pagination, retry) come from a `TableLabels` object. Pass your own translated object to the table; the defaults are English. Page buttons have spoken labels too (`firstPage`, `previousPage`, `nextPage`, `lastPage`, `page`).

## Tests

`resetTableConfig()` clears the contract and fetcher.
