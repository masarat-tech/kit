<script setup lang="ts">
  import { Field } from '@/components/form';
</script>

<template>
  <div class="w-full max-w-sm">
    <Field.Password label="Password" description="At least 8 characters." test-id="password">
      <template #label-action>
        <a href="#" class="text-primary-500 text-sm">Forgot it?</a>
      </template>
    </Field.Password>
  </div>
</template>
