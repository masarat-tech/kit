<script setup lang="ts">
  import { ref } from 'vue';
  import { Field } from '@/components/form';

  const twoFactor = ref(false);
</script>

<template>
  <div class="flex flex-col gap-4">
    <Field.Switch v-model="twoFactor" label="Two-factor authentication" description="Ask for a code from your phone when you sign in." test-id="two-factor" />
    <div class="flex items-center gap-6">
      <Field.Switch label="Small" size="small" :default-value="true" test-id="small" />
      <Field.Switch label="Large" size="large" :default-value="true" test-id="large" />
      <Field.Switch label="Disabled" disabled test-id="disabled" />
    </div>
  </div>
</template>
