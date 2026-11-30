<script setup lang="ts">
  import { InfiniteScroll } from '@/components';
  import { useDataInfiniteScroll } from '@/composables';

  interface User {
    id: number;
    name: string;
    email: string;
  }
  const { data, hasMore, isFetchingNextPage, fetchNextPage } = useDataInfiniteScroll<User>({
    endpoint: '/users',
    queryKey: ['users', 'cards'],
    limit: 8,
  });
</script>

<template>
  <InfiniteScroll :has-more="hasMore" :loading="isFetchingNextPage" max-height="320px" class="w-full max-w-md rounded-lg border border-border-default" @load-more="fetchNextPage">
    <ul class="divide-y divide-border-default">
      <li v-for="user in data" :key="user.id" class="px-4 py-3">
        <p class="font-medium">{{ user.name }}</p>
        <p class="text-text-caption text-sm">{{ user.email }}</p>
      </li>
    </ul>
  </InfiniteScroll>
</template>
