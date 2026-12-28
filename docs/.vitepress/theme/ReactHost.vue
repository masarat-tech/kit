<script setup lang="ts">
  // Where a React example (or the toaster) lives on a Vue page: it mounts a React root in the browser
  // and unmounts it with the page.
  import { onBeforeUnmount, onMounted, ref } from 'vue';
  import type { Loader } from './react/mount';

  const props = defineProps<{ load?: Loader; toaster?: boolean }>();
  const host = ref<HTMLElement>();
  let root: { unmount(): void } | undefined;

  onMounted(async () => {
    const { mountExample, mountToaster } = await import('./react/mount');
    if (!host.value) return;
    root = props.toaster ? mountToaster(host.value) : props.load ? mountExample(host.value, props.load) : undefined;
  });
  onBeforeUnmount(() => root?.unmount());
</script>

<template>
  <div ref="host" class="kit-react-host" />
</template>
