<script setup lang="ts">
  import { ref } from 'vue';
  import { Field } from '@/components/form';

  const volume = ref(40);
  const price = ref([200, 800]);
</script>

<template>
  <div class="flex w-full max-w-md flex-col gap-6">
    <Field.Slider v-model="volume" label="Volume" :min="0" :max="100" :step="5" show-value test-id="volume" />
    <Field.Slider
      v-model="price"
      range
      label="Price"
      :min="0"
      :max="1000"
      :step="50"
      :min-steps-between-thumbs="2"
      :format-value="(v: number) => `$${v}`"
      show-value
      marks
      test-id="price"
    />
    <Field.Slider label="Locked" :default-value="30" disabled test-id="locked" />
  </div>
</template>
