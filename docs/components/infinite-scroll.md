---
title: Infinite scroll
---

# Infinite scroll

A scrolling box that asks for more when its end comes into view. Put any list inside; for tables use [InfiniteScrollTable](/components/data-table#infinite-scroll), for selects the [infinite-scroll select](/components/infinite-scroll-select).

<Example name="infinite-scroll/Demo" />

## Installation

<Install item="infinite-scroll" />

## Usage

```vue
<InfiniteScroll :has-more="hasMore" :loading="isFetchingNextPage" max-height="400px" @load-more="fetchNextPage">
  <ul>…</ul>
</InfiniteScroll>
```

`load-more` fires when the end is `distance` pixels (120) away, while `has-more` is true and nothing is loading. `useDataInfiniteScroll` gives you all three, as in the example. A spinner shows while `loading`; replace it with the `#loading` slot.

`max-height` (400px) or `height` sizes the box; `fit-height` makes it fill a flex parent instead. `hide-scrollbar` is on by default.

## Examples

### Virtual scrolling

For long lists, `virtual` renders only the rows in view. Pass all the `items` and a fixed `item-height`; the default slot receives the visible `items` to draw.

<Example name="infinite-scroll/Virtual" />

## API

<Props file="infinite-scroll/InfiniteScroll.vue" />
