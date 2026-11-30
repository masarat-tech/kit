<script setup lang="ts">
  import { Field } from '@/components/form';
</script>

<template>
  <div class="flex w-full max-w-sm flex-col gap-4">
    <Field.Text label="Display name" description="Shown on your public profile." test-id="display-name" />
    <Field.Text label="Company" model-value="Masarat" disabled test-id="company" />
  </div>
</template>
