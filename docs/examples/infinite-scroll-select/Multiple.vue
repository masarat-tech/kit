<script setup lang="ts">
  import { ref } from 'vue';
  import { Field } from '@/components/form';

  interface User {
    id: number;
    name: string;
  }
  // Editing: the saved users are not on the first page, so pass them to show their names.
  const saved: User[] = [{ id: 40, name: 'Karim Nabil' }];
  const members = ref<number[]>([40]);
</script>

<template>
  <div class="flex w-full max-w-sm flex-col gap-2">
    <Field.InfiniteScrollSelect
      v-model="members"
      label="Members"
      endpoint="/users"
      :query-key="['users', 'options']"
      :initial-filters="{ status: 'active' }"
      option-label="name"
      :initial-options="saved"
      multiple
      searchable
      test-id="members"
    />
    <p class="text-text-default text-sm">members = {{ members }}</p>
  </div>
</template>
