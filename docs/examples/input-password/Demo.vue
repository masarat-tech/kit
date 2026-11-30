<script setup lang="ts">
  import { Field } from '@/components/form';
</script>

<template>
  <div class="w-full max-w-sm">
    <Field.Password label="Password" autocomplete="new-password" test-id="password" />
  </div>
</template>
