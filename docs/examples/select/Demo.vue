<script setup lang="ts">
  import { ref } from 'vue';
  import { Field } from '@/components/form';

  const countries = [
    { label: 'Egypt', value: 'eg' },
    { label: 'Saudi Arabia', value: 'sa' },
    { label: 'United Arab Emirates', value: 'ae' },
    { label: 'United Kingdom', value: 'gb' },
    { label: 'United States', value: 'us' },
  ];
  const country = ref<string>();
</script>

<template>
  <div class="w-full max-w-sm">
    <Field.Select v-model="country" label="Country" :options="countries" option-label="label" option-value="value" placeholder="Pick a country" test-id="country" />
  </div>
</template>
