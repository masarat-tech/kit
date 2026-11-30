<script setup lang="ts">
  import { ref } from 'vue';
  import { Field } from '@/components/form';

  const code = ref('');
</script>

<template>
  <div class="flex flex-col items-center gap-3">
    <Field.Otp v-model="code" label="Verification code" integer-only test-id="otp" />
    <p class="text-text-default text-sm">Value: "{{ code }}"</p>
  </div>
</template>
