<script setup lang="ts">
  import { InfiniteScrollTable } from '@/components';
  import { useDataInfiniteScroll } from '@/composables';
  import { columns, type User } from './columns';

  const list = useDataInfiniteScroll<User>({ endpoint: '/users', queryKey: ['users', 'feed'], limit: 10 });
  const { data, hasMore, isLoading, isFetchingNextPage, isError, fetchNextPage } = list;
</script>

<template>
  <InfiniteScrollTable
    :columns="columns"
    :value="data"
    :has-more="hasMore"
    :loading="isLoading"
    :is-fetching-next-page="isFetchingNextPage"
    :is-error="isError"
    max-height="360px"
    class="w-full"
    @load-more="fetchNextPage"
    @sort="list.sort"
  />
</template>
