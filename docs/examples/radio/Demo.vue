<script setup lang="ts">
  import { ref } from 'vue';
  import { Field } from '@/components/form';

  // Single radios sharing one v-model: for options laid out apart, each with its own text.
  const delivery = ref('standard');
</script>

<template>
  <div class="flex w-full max-w-md flex-col gap-4">
    <Field.Radio v-model="delivery" value="standard" label="Standard" description="3 to 5 days, free." test-id="standard" />
    <Field.Radio v-model="delivery" value="express" label="Express" description="Next day, $9." test-id="express" />
    <p class="text-text-default text-sm">delivery = {{ delivery }}</p>
  </div>
</template>
