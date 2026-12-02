<script setup lang="ts">
  import { ref } from 'vue';
  import { Combobox } from '@/components/ui/combobox';

  const frameworks = ['Vue', 'Nuxt', 'React', 'Svelte', 'Angular', 'Solid'].map((name) => ({ name }));
  const picked = ref<string>();
</script>

<template>
  <div class="flex w-full max-w-xs flex-col gap-2">
    <Combobox v-model="picked" :options="frameworks" option-label="name" option-value="name" searchable placeholder="Framework" test-id="framework" />
    <p class="text-text-caption text-sm">{{ picked ?? 'Nothing picked' }}</p>
  </div>
</template>
