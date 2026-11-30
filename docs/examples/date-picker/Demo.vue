<script setup lang="ts">
  import { ref } from 'vue';
  import { Field } from '@/components/form';

  const day = ref<Date | null>(null);
</script>

<template>
  <div class="flex w-full max-w-sm flex-col gap-2">
    <Field.DatePicker v-model="day" label="Start date" placeholder="Pick a date" test-id="start" />
    <p class="text-text-default text-sm">{{ day ? day.toISOString() : 'null' }}</p>
  </div>
</template>
