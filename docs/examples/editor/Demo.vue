<script setup lang="ts">
  import { ref } from 'vue';
  import { Field } from '@/components/form';

  const html = ref('<h2>Release notes</h2><p>The <strong>editor</strong> keeps its value as HTML.</p><ul><li>Headings, lists, quotes</li><li>Links and code</li></ul>');
</script>

<template>
  <div class="flex w-full flex-col gap-3">
    <Field.Editor v-model="html" label="Description" placeholder="Write something…" min-height="160px" max-height="320px" test-id="description" />
    <details class="text-sm">
      <summary class="cursor-pointer">The value</summary>
      <pre class="bg-bg-default mt-2 overflow-auto rounded-md p-3 text-xs whitespace-pre-wrap">{{ html }}</pre>
    </details>
  </div>
</template>
