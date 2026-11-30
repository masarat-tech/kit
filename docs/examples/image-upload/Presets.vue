<script setup lang="ts">
  import { Field } from '@/components/form';
</script>

<template>
  <div class="flex flex-wrap items-start justify-center gap-10">
    <Field.ImageUpload label="Avatar" size-preset="avatar" crop :crop-aspect-ratio="1" test-id="avatar" />
    <Field.ImageUpload label="Logo" size-preset="logo" test-id="logo" />
    <Field.ImageUpload label="Small logo" size-preset="smallLogo" test-id="small-logo" />
  </div>
</template>
