<script setup lang="ts">
  import { Field } from '@/components/form';
</script>

<template>
  <div class="w-full max-w-md">
    <Field.ImageUpload label="Cover image" :max-size-mb="2" test-id="cover" />
  </div>
</template>
