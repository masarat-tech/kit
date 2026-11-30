<script setup lang="ts">
  import { ref } from 'vue';
  import { Field } from '@/components/form';

  const search = ref('');
</script>

<template>
  <div class="flex w-full max-w-sm flex-col gap-2">
    <Field.Text v-model="search" placeholder="Search users" icon="hugeicons--search-01" test-id="search" />
    <p class="text-text-caption text-sm">You typed: {{ search || '—' }}</p>
  </div>
</template>
