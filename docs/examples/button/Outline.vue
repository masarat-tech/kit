<script setup lang="ts">
  import { Button } from '@/components';
</script>

<template>
  <Button test-id="default" outline>Default</Button>
  <Button test-id="danger" variant="danger" outline>Danger</Button>
  <Button test-id="success" variant="success" outline>Success</Button>
  <Button test-id="warning" variant="warning" outline>Warning</Button>
</template>
