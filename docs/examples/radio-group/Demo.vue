<script setup lang="ts">
  import { ref } from 'vue';
  import { Field } from '@/components/form';

  const plans = [
    { label: 'Monthly, $12', value: 'monthly' },
    { label: 'Yearly, $120 (2 months free)', value: 'yearly' },
    { label: 'Lifetime', value: 'lifetime', disabled: true },
  ];
  const plan = ref('monthly');
</script>

<template>
  <div class="flex flex-col gap-3">
    <Field.RadioGroup v-model="plan" label="Billing" :options="plans" test-id="billing" />
    <p class="text-text-default text-sm">plan = {{ plan }}</p>
  </div>
</template>
