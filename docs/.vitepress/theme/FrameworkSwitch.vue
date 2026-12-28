<script setup lang="ts">
  // Vue | React in the top bar: the same page of the other kit.
  import { computed } from 'vue';
  import { useData, withBase } from 'vitepress';

  const { page } = useData();
  const isReact = computed(() => page.value.relativePath.startsWith('react/'));
  const target = (react: boolean) => {
    const shared = page.value.relativePath.replace(/^react\//, '');
    const path = react ? `react/${shared}` : shared;
    return withBase(`/${path.replace(/(^|\/)index\.md$/, '$1').replace(/\.md$/, '')}`);
  };
</script>

<template>
  <div class="kit-framework" role="group" aria-label="Framework">
    <a :href="target(false)" :aria-current="!isReact ? 'page' : undefined">Vue</a>
    <a :href="target(true)" :aria-current="isReact ? 'page' : undefined">React</a>
  </div>
</template>
