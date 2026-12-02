<script setup lang="ts">
  import { ref } from 'vue';
  import { Button, Table } from '@/components';
  import { columns } from './columns';

  // The states the composable reports, set by hand here to show each one.
  const state = ref<'loading' | 'empty' | 'search-empty' | 'error'>('loading');
</script>

<template>
  <div class="flex w-full flex-col gap-4">
    <div class="flex flex-wrap gap-2">
      <Button v-for="s in ['loading', 'empty', 'search-empty', 'error'] as const" :key="s" size="sm" :outline="state !== s" test-id="state" @click="state = s">{{ s }}</Button>
    </div>
    <Table
      :columns="columns"
      :value="[]"
      :loading="state === 'loading'"
      :skeleton-rows="3"
      :is-search-empty="state === 'search-empty'"
      :is-error="state === 'error'"
      :error-action="() => (state = 'loading')"
    />
  </div>
</template>
