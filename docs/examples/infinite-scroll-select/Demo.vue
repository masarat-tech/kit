<script setup lang="ts">
  import { ref } from 'vue';
  import { Field } from '@/components/form';

  // Loads 10 users at a time from GET /users (this site's pretend backend) as the list scrolls.
  const userId = ref<number>();
</script>

<template>
  <div class="flex w-full max-w-sm flex-col gap-2">
    <Field.InfiniteScrollSelect v-model="userId" label="Assignee" endpoint="/users" :query-key="['users', 'options']" option-label="name" searchable placeholder="Pick a user" test-id="assignee" />
    <p class="text-text-default text-sm">userId = {{ userId ?? '—' }}</p>
  </div>
</template>
