<script setup lang="ts">
  import { ref } from 'vue';
  import { Field } from '@/components/form';

  const newsletter = ref(true);
</script>

<template>
  <div class="flex flex-col gap-4">
    <Field.Checkbox v-model="newsletter" label="Send me the monthly newsletter" description="One email a month. Unsubscribe any time." test-id="newsletter" />
    <Field.Checkbox label="Disabled" disabled test-id="disabled" />
  </div>
</template>
