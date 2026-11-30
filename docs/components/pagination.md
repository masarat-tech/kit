---
title: Pagination
---

# Pagination

Page numbers with previous, next, first and last buttons, and ellipses for long ranges. The [data table](/components/data-table) uses it in its footer.

<Example name="pagination/Demo" />

## Installation

<Install item="ui/pagination" />

## Usage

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

`total` is the number of items and `items-per-page` the page size; the component works out the pages. `sibling-count` is how many numbers show around the current one, and `show-edges` keeps the first and last. `PaginationFirst` and `PaginationLast` jump to the ends. Give the buttons an `aria-label` in your language.

## API

<Props file="ui/pagination/Pagination.vue" />
