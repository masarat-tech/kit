<script setup lang="ts">
  import { ref } from 'vue';
  import { Field } from '@/components/form';

  const search = ref('');
  const onlyActive = ref(true);
</script>

<template>
  <div class="flex w-full max-w-sm flex-col gap-4">
    <Field.Text v-model="search" placeholder="Search users" icon="hugeicons--search-01" test-id="search" />
    <Field.Switch v-model="onlyActive" label="Only active users" test-id="only-active" />
    <p class="text-text-default text-sm">search = "{{ search }}", onlyActive = {{ onlyActive }}</p>
  </div>
</template>
