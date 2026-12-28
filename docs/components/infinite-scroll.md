---
title: Infinite scroll
---

# Infinite scroll

A scrolling box that asks for more when its end comes into view. Put any list inside; for tables use [InfiniteScrollTable](/components/data-table#infinite-scroll), for selects the [infinite-scroll select](/components/infinite-scroll-select).

<Example name="infinite-scroll/Demo" />

## Installation

<Install item="infinite-scroll" />

## Usage

<!--vue-->
```vue
<InfiniteScroll :has-more="hasMore" :loading="isFetchingNextPage" max-height="400px" @load-more="fetchNextPage">
  <ul>…</ul>
</InfiniteScroll>
```
<!--/vue-->
<!--react-->
```tsx
<InfiniteScroll hasMore={hasMore} loading={isFetchingNextPage} maxHeight="400px" onLoadMore={fetchNextPage}>
  <ul>…</ul>
</InfiniteScroll>
```
<!--/react-->

`[[vue:load-more|react:onLoadMore]]` fires when the end is `distance` pixels (120) away, while `[[vue:has-more|react:hasMore]]` is true and nothing is loading. `useDataInfiniteScroll` gives you all three, as in the example. A spinner shows while `loading`; replace it with [[vue:the `#loading` slot|react:the `loader` prop]].

`[[vue:max-height|react:maxHeight]]` (400px) or `height` sizes the box; `[[vue:fit-height|react:fitHeight]]` makes it fill a flex parent instead. `[[vue:hide-scrollbar|react:hideScrollbar]]` is on by default.

## Examples

### Virtual scrolling

For long lists, `virtual` renders only the rows in view. Pass all the `items` and a fixed `[[vue:item-height|react:itemHeight]]`; [[vue:the default slot receives|react:`children` is a function that receives]] the visible `items` to draw.

<Example name="infinite-scroll/Virtual" />

## API

<!--vue-->
<Props file="infinite-scroll/InfiniteScroll.vue" />
<!--/vue-->
<!--react-->
<Props item="infinite-scroll" type="InfiniteScrollProps" />
<!--/react-->
