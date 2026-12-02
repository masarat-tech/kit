<script setup lang="ts">
  import { ErrorPlaceholder } from '@/components';
  import { info } from '@/utils/toast';
</script>

<template>
  <ErrorPlaceholder title="Could not load invoices" description="Check your connection and try again." :button-action="() => info('Retrying…')" test-id="invoices-retry" />
</template>
