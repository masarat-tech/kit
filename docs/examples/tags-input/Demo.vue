<script setup lang="ts">
  import { ref } from 'vue';
  import { Field } from '@/components/form';

  const tags = ref(['vue', 'typescript']);
</script>

<template>
  <div class="flex w-full max-w-md flex-col gap-2">
    <Field.TagsInput v-model="tags" label="Tags" placeholder="Type and press Enter" description="Backspace removes the last tag." test-id="tags" />
    <p class="text-text-default text-sm">{{ tags }}</p>
  </div>
</template>
