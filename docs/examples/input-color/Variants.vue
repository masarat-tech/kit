<script setup lang="ts">
  import { Field } from '@/components/form';

  const palette = ['#ef4444', '#f97316', '#eab308', '#22c55e', '#0ea5e9', '#6366f1', '#a855f7', '#111827'];
</script>

<template>
  <div class="grid w-full max-w-2xl items-start gap-6 sm:grid-cols-3">
    <Field.Color label="Default" :presets="palette" test-id="default" />
    <Field.Color label="Swatch" variant="swatch" shape="circle" :presets="palette" test-id="swatch" />
    <Field.Color label="Wheel" variant="wheel" test-id="wheel" />
  </div>
</template>
