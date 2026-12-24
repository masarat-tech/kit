<script setup lang="ts">
  import { ref } from 'vue';
  import { Field } from '@/components/form';

  const mood = ref('😀');
</script>

<template>
  <div class="flex flex-col gap-4">
    <Field.EmojiPicker v-model="mood" label="Mood" clearable test-id="mood" />
    <p class="text-sm">Chosen: {{ mood || 'none' }}</p>
  </div>
</template>
