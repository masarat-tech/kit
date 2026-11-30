<script setup lang="ts">
  import { ref } from 'vue';
  import { Field } from '@/components/form';

  const channels = [
    { label: 'Email', value: 'email' },
    { label: 'SMS', value: 'sms' },
    { label: 'Push notifications', value: 'push' },
    { label: 'Phone call', value: 'call', disabled: true },
  ];
  const picked = ref<string[]>(['email']);
</script>

<template>
  <div class="flex flex-col gap-3">
    <Field.CheckboxGroup v-model="picked" label="Notify me by" :options="channels" test-id="channels" />
    <p class="text-text-default text-sm">{{ picked }}</p>
  </div>
</template>
