<script setup lang="ts">
  import { Button } from '@/components';
</script>

<template>
  <Button test-id="fill">Fill</Button>
  <Button kind="outline" test-id="outline">Outline</Button>
  <Button kind="ghost" test-id="ghost">Ghost</Button>
  <Button kind="link" test-id="link">Link</Button>
  <Button kind="outline" variant="danger" test-id="danger-outline">Danger outline</Button>
  <Button kind="ghost" variant="success" test-id="success-ghost">Success ghost</Button>
</template>
