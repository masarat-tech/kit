<script setup lang="ts">
  import { InfiniteScroll } from '@/components';

  // 10,000 rows, but only the ones in view (plus a few) are in the page.
  const rows = Array.from({ length: 10_000 }, (_, i) => ({ id: i + 1, label: `Row ${i + 1}` }));
</script>

<template>
  <InfiniteScroll :has-more="false" :loading="false" virtual :items="rows" :item-height="40" max-height="320px" class="w-full max-w-md rounded-lg border border-border-default">
    <template #default="{ items }">
      <div v-for="row in items" :key="row.id" class="flex h-10 items-center border-b px-4 text-sm border-border-default">{{ row.label }}</div>
    </template>
  </InfiniteScroll>
</template>
