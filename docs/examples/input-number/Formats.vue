<script setup lang="ts">
  import { ref } from 'vue';
  import { Field } from '@/components/form';

  const price = ref(1250.5);
  const discount = ref(0.15);
  const weight = ref(2.4);
</script>

<template>
  <div class="grid w-full max-w-xl gap-4 sm:grid-cols-3">
    <Field.Number v-model="price" label="Price" :format-options="{ style: 'currency', currency: 'USD' }" hide-steppers test-id="price" />
    <Field.Number v-model="discount" label="Discount" :step="0.05" :min="0" :max="1" :format-options="{ style: 'percent' }" test-id="discount" />
    <Field.Number v-model="weight" label="Weight" :step="0.1" :format-options="{ style: 'unit', unit: 'kilogram' }" test-id="weight" />
  </div>
  <p class="text-text-default w-full text-center text-sm">Values: {{ price }}, {{ discount }}, {{ weight }}</p>
</template>
