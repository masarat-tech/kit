<script setup lang="ts">
  import { Field } from '@/components/form';
</script>

<template>
  <div class="flex flex-wrap items-center gap-6">
    <Field.Checkbox label="Small" size="small" :default-value="true" test-id="small" />
    <Field.Checkbox label="Default" :default-value="true" test-id="default" />
    <Field.Checkbox label="Large" size="large" :default-value="true" test-id="large" />
    <Field.Checkbox label="Circle" shape="circle" :default-value="true" test-id="circle" />
  </div>
</template>
