<script setup lang="ts">
  import { Button } from '@/components';
</script>

<template>
  <Button test-id="sm" size="sm">Small</Button>
  <Button test-id="default">Default</Button>
  <Button test-id="lg" size="lg">Large</Button>
  <Button test-id="icon" size="icon" icon="hugeicons--add-01" aria-label="Add" />
</template>
