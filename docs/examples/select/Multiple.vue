<script setup lang="ts">
  import { ref } from 'vue';
  import { Field } from '@/components/form';

  const skills = ['Vue', 'TypeScript', 'Tailwind', 'Testing', 'Accessibility', 'Design'].map((name) => ({ name }));
  const picked = ref<string[]>(['Vue', 'TypeScript']);
</script>

<template>
  <div class="flex w-full max-w-sm flex-col gap-2">
    <Field.Select v-model="picked" label="Skills" multiple :options="skills" option-label="name" option-value="name" :max-selected-labels="3" show-clear test-id="skills" />
    <p class="text-text-default text-sm">{{ picked }}</p>
  </div>
</template>
