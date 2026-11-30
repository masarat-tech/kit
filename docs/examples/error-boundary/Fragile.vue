<script setup lang="ts">
  // A widget that fails to render when told to, to show the boundary at work.
  const props = defineProps<{ broken: boolean }>();
  const total = () => {
    if (props.broken) throw new Error('Cannot read the chart data');
    return 1280;
  };
</script>

<template>
  <div class="rounded-lg border p-6 text-center border-border-default">
    <p class="text-text-caption text-sm">Sales this week</p>
    <p class="text-3xl font-bold">{{ total() }}</p>
  </div>
</template>
