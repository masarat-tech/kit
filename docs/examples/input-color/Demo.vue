<script setup lang="ts">
  import { ref } from 'vue';
  import { Field } from '@/components/form';

  const brand = ref('#0ea5e9');
</script>

<template>
  <div class="flex w-full max-w-sm flex-col gap-2">
    <Field.Color v-model="brand" label="Brand colour" test-id="brand" />
    <div class="h-10 rounded-md" :style="{ background: brand }" />
  </div>
</template>
