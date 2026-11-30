<script setup lang="ts">
  import { ref } from 'vue';
  import { Field } from '@/components/form';

  interface Plan {
    id: number;
    name: string;
    price: number;
  }
  const plans: Plan[] = [
    { id: 1, name: 'Starter', price: 9 },
    { id: 2, name: 'Team', price: 29 },
    { id: 3, name: 'Business', price: 99 },
  ];
  // A function as option-value: the field holds what it returns, here the whole plan.
  const plan = ref<Plan>();
</script>

<template>
  <div class="flex w-full max-w-sm flex-col gap-2">
    <Field.Select v-model="plan" label="Plan" :options="plans" option-label="name" :option-value="(p: Plan) => p" test-id="plan" />
    <p class="text-text-default text-sm">{{ plan ? `${plan.name}: $${plan.price} a month` : 'No plan yet' }}</p>
  </div>
</template>
