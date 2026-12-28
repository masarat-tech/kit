---
title: Connecting your backend
---

# Connecting your backend

The pieces work without setup, except where backends differ. Each of those is one call at startup, in `src/[[vue:main.ts|react:main.tsx]]`. Set up only what you installed.

<!--vue-->
```ts
// src/main.ts
import { createApp } from 'vue';
import { VueQueryPlugin } from '@tanstack/vue-query';
import { createQueryClient } from '@/lib/queryClient';
import { configureTable } from '@masarat-tech/kit-core/lib/table';
import { configureUpload } from '@masarat-tech/kit-core/lib/upload';
import { setupYupLocale } from '@masarat-tech/kit-core/lib/yup';
import { getApiErrorMessage } from '@masarat-tech/kit-core/utils/apiError';
import { error } from '@/utils/toast';
import App from './App.vue';
import './css/index.css';

const app = createApp(App);
app.use(VueQueryPlugin, { queryClient: createQueryClient({ onMutationError: (e) => error(getApiErrorMessage(e)) }) });
configureTable({ fetcher: (endpoint, params) => api.get(endpoint, { params }).then((r) => r.data) });
configureUpload({ uploader: myUploader });
setupYupLocale();
app.mount('#app');
```
<!--/vue-->
<!--react-->
```tsx
// src/main.tsx
import { createRoot } from 'react-dom/client';
import { QueryClientProvider } from '@tanstack/react-query';
import { createQueryClient } from '@/lib/queryClient';
import { configureTable } from '@masarat-tech/kit-core/lib/table';
import { configureUpload } from '@masarat-tech/kit-core/lib/upload';
import { setupYupLocale } from '@masarat-tech/kit-core/lib/yup';
import { getApiErrorMessage } from '@masarat-tech/kit-core/utils/apiError';
import { error } from '@/utils/toast';
import App from './App';
import './css/index.css';

const queryClient = createQueryClient({ onMutationError: (e) => error(getApiErrorMessage(e)) });
configureTable({ fetcher: (endpoint, params) => api.get(endpoint, { params }).then((r) => r.data) });
configureUpload({ uploader: myUploader });
setupYupLocale();

createRoot(document.getElementById('root')!).render(
  <QueryClientProvider client={queryClient}>
    <App />
  </QueryClientProvider>
);
```
<!--/react-->

## The query client

Tables, infinite lists, the infinite-scroll select and uploads run on [TanStack Query](https://tanstack.com/query).

<Install item="lib/queryClient" />

This one is copied into `src/lib/` because it uses the query library of your framework (`[[vue:@tanstack/vue-query|react:@tanstack/react-query]]`). The other pieces on this page, `lib/table`, `lib/upload` and `lib/yup`, are framework-free and come from `@masarat-tech/kit-core`: nothing is copied for them.

`createQueryClient(options)` returns a `QueryClient` with sensible defaults:

- A failed query is retried up to 3 times, except for 4xx answers (not found, forbidden, invalid), which would fail the same way again. 408 and 429 are retried.
- Mutations are never retried, so a request is not sent twice.
- `onMutationError` runs for every failed mutation that has no `onError` of its own: one place to toast errors. A form that maps errors to its fields passes its own `onError` and is left alone.
- `keyScope` adds a value to every cache key, for something that changes responses without being in the keys (the language, a tenant): `keyScope: () => [[vue:i18n.global.locale.value|react:i18n.language]]`.

## Tables and lists

<Install item="lib/table" />

`configureTable({ fetcher })` tells every table how to make a request. The fetcher gets the endpoint and the params, and returns the response body:

```ts
// Axios
configureTable({ fetcher: (endpoint, params) => api.get(endpoint, { params }).then((r) => r.data) });

// fetch
configureTable({
  fetcher: async (endpoint, params) => {
    const query = new URLSearchParams(Object.entries(params).filter(([, v]) => v != null && v !== '').map(([k, v]) => [k, String(v)]));
    const response = await fetch(`${baseUrl}${endpoint}?${query}`);
    if (!response.ok) throw new Error(String(response.status));
    return response.json();
  },
});
```

### A different backend

By default the tables send `page`, `limit`, `search`, `sortKey`, `order` and `filters[name]`, and read this response:

```json
{
  "data": [ … ],
  "meta": { "currentPage": 2, "itemsPerPage": 10, "totalItems": 42, "totalPages": 5, "hasNextPage": true, "hasPreviousPage": true }
}
```

If yours differs, describe it once with `createContract`: the names of its params and where its response keeps the rows and the pagination facts. Name only what your backend sends; the rest is worked out (`totalPages` from `total` and `limit`, `hasNext` from the page…).

```ts
import { configureTable, createContract } from '@masarat-tech/kit-core/lib/table';

// Django REST Framework: ?page=2&page_size=10&status=x → { count, next, previous, results }
configureTable({
  fetcher,
  contract: createContract({
    request: { limit: 'page_size', filters: 'flat', extra: (s) => ({ ordering: s.sortKey ? `${s.order === 'DESC' ? '-' : ''}${s.sortKey}` : undefined }) },
    response: { items: 'results', total: 'count', hasNext: 'next', hasPrev: 'previous' },
  }),
});

// Laravel paginate(): { data, current_page, per_page, total, last_page }
createContract({
  request: { limit: 'per_page' },
  response: { items: 'data', page: 'current_page', limit: 'per_page', total: 'total', totalPages: 'last_page' },
});

// Cursor pagination: { items, nextCursor }
createContract({ response: { items: 'items', nextCursor: 'nextCursor' } });
```

- `request` renames params (`false` drops one), sets how filters are sent (`bracket`, `flat`, or a function), how the order is written (`orderValues: { asc: 'asc', desc: 'desc' }`), and `extra` params built from the whole state.
- `response` paths are dotted (`meta.total`) and can be a list tried in order (`['meta.total', 'total']`).

A table that talks to another backend passes its own `contract` or `fetcher` to `useDataTable`.

## Uploads

`configureUpload({ uploader })`: see [Uploads](/lib/upload).

## Error bodies

`@masarat-tech/kit-core/utils/apiError` reads errors from Axios and from ofetch out of the box. For another client, see [API errors](/utils/api-error#another-http-client).

## The Axios client (optional)

`lib/api` is the starter's Axios client and the table fetcher that uses it (`fetchTableData`, drops empty params), ready for `configureTable({ fetcher: fetchTableData })`.

<Install item="lib/api" />

It is app code: the client reads `config.apiBaseUrl` from your app's `src/config/env.ts`, which the kit does not write. Create that file (with [`defineEnv`](/utils/define-env), reading `VITE_API_BASE_URL`), or point the client at your base URL. `kit add` reminds you. The client carries only its defaults (base URL, 10 s timeout); add your auth header and error handling with `api.interceptors`.
