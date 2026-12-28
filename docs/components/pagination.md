---
title: Pagination
---

# Pagination

Page numbers with previous, next, first and last buttons, and ellipses for long ranges. The [data table](/components/data-table) uses it in its footer.

<Example name="pagination/Demo" />

## Installation

<Install item="ui/pagination" />

## Usage

<!--vue-->
```vue
<Pagination v-slot="{ page: current }" v-model:page="page" :total="200" :items-per-page="10" :sibling-count="1" show-edges>
  <PaginationContent v-slot="{ items }">
    <PaginationPrevious />
    <template v-for="(item, index) in items" :key="index">
      <PaginationItem v-if="item.type === 'page'" :value="item.value" :is-active="item.value === current">{{ item.value }}</PaginationItem>
      <PaginationEllipsis v-else :index="index" />
    </template>
    <PaginationNext />
  </PaginationContent>
</Pagination>
```
<!--/vue-->
<!--react-->
```tsx
<Pagination page={page} onPageChange={setPage} total={200} itemsPerPage={10} siblingCount={1} showEdges>
  <PaginationContent>
    {({ items }) => (
      <>
        <PaginationPrevious />
        {items.map((item, index) =>
          item.type === 'page' ? <PaginationItem key={index} value={item.value}>{item.value}</PaginationItem> : <PaginationEllipsis key={index} />
        )}
        <PaginationNext />
      </>
    )}
  </PaginationContent>
</Pagination>
```
<!--/react-->

`total` is the number of items and `[[vue:items-per-page|react:itemsPerPage]]` the page size; the component works out the pages. `[[vue:sibling-count|react:siblingCount]]` is how many numbers show around the current one, and `[[vue:show-edges|react:showEdges]]` keeps the first and last. `PaginationFirst` and `PaginationLast` jump to the ends. Give the buttons an `aria-label` in your language.

## API

<!--vue-->
<Props file="ui/pagination/Pagination.vue" />
<!--/vue-->
<!--react-->
<Props item="ui/pagination" type="PaginationProps" />
<!--/react-->
