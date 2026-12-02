<script setup lang="ts">
  import { ref } from 'vue';
  import { Field } from '@/components/form';

  const phone = ref('');
</script>

<template>
  <div class="flex w-full max-w-sm flex-col gap-2">
    <Field.Phone v-model="phone" label="Mobile" default-country="EG" show-clear test-id="mobile" />
    <p class="text-text-default text-sm">Value: "{{ phone }}"</p>
  </div>
</template>
