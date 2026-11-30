<script setup lang="ts">
  import { ref } from 'vue';
  import {
    Pagination,
    PaginationContent,
    PaginationEllipsis,
    PaginationItem,
    PaginationNext,
    PaginationPrevious,
  } from '@/components';

  const page = ref(4);
</script>

<template>
  <div class="flex flex-col items-center gap-2">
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
    <p class="text-text-caption text-sm">Page {{ page }} of 20</p>
  </div>
</template>
