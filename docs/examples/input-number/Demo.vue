<script setup lang="ts">
  import { ref } from 'vue';
  import { Field } from '@/components/form';

  const quantity = ref(1);
</script>

<template>
  <div class="w-full max-w-xs">
    <Field.Number v-model="quantity" label="Quantity" :min="1" :max="10" test-id="quantity" />
  </div>
</template>
