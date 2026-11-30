<script setup lang="ts">
  import { Button } from '@/components';
</script>

<template>
  <Button test-id="default">Default</Button>
  <Button test-id="danger" variant="danger">Danger</Button>
  <Button test-id="success" variant="success">Success</Button>
  <Button test-id="warning" variant="warning">Warning</Button>
  <Button test-id="ghost" variant="ghost">Ghost</Button>
  <Button test-id="link" variant="link">Link</Button>
</template>
