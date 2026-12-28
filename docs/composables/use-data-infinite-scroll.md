---
title: useDataInfiniteScroll
---

# useDataInfiniteScroll

Like [`useDataTable`](/composables/use-data-table), but it appends pages instead of replacing them: for feeds, long lists and selects that load as they scroll. It uses `useInfiniteQuery`.

## Installation

<Install item="[[vue:composables|react:hooks]]/useDataInfiniteScroll" />

## Usage

```ts
import { useDataInfiniteScroll } from '@/[[vue:composables|react:hooks]]';

const list = useDataInfiniteScroll<Notification>({
  endpoint: '/notifications',
  queryKey: ['notifications'],
  limit: 20,
});
// list.data: every row loaded so far · list.hasMore · list.fetchNextPage() · list.isFetchingNextPage
```

Show it with [`InfiniteScrollTable`](/components/data-table#infinite-scroll), the [`InfiniteScroll`](/components/infinite-scroll) box, or the [infinite-scroll select](/components/infinite-scroll-select). Search, filters and sort work as in `useDataTable` and start again from the first page.

`urlState` works as in [`useDataTable`](/composables/use-data-table#keeping-the-state-in-the-url) (without a page number), including `selections` and `setSelection` for filters backed by a paginated select.

[[vue:`endpoint` and `queryKey` may be refs or getters, so the list can follow a route param. |react:`endpoint` and `queryKey` are read on every render, so the list can follow a route param. ]]With `paginationType: 'cursor'` it asks for the next cursor the backend sent instead of a page number.
