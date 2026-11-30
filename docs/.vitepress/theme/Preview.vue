<script setup lang="ts">
  // A live example and its source, like shadcn's Preview / Code tabs. The code comes from the
  // `code` slot, where the page includes the example file with `<<<`, so it is highlighted at build.
  import { ref } from 'vue';

  withDefaults(defineProps<{ align?: 'center' | 'start' }>(), { align: 'center' });
  const tab = ref<'preview' | 'code'>('preview');
</script>

<template>
  <div class="kit-demo">
    <div class="kit-demo-tabs" role="tablist">
      <button type="button" role="tab" :aria-selected="tab === 'preview'" @click="tab = 'preview'">Preview</button>
      <button type="button" role="tab" :aria-selected="tab === 'code'" @click="tab = 'code'">Code</button>
    </div>
    <div v-show="tab === 'preview'" class="kit-preview" :class="`kit-preview-${align}`"><slot /></div>
    <div v-show="tab === 'code'" class="kit-demo-code"><slot name="code" /></div>
  </div>
</template>
