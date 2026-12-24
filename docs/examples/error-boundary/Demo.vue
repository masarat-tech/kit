<script setup lang="ts">
  import { ref } from 'vue';
  import { Button, ErrorBoundary, ErrorPlaceholder } from '@/components';
  import Fragile from './Fragile.vue';

  const broken = ref(false);
</script>

<template>
  <div class="flex w-full max-w-lg flex-col items-center gap-4">
    <Button kind="outline" variant="danger" test-id="break" @click="broken = true">Break the widget</Button>
    <ErrorBoundary @reset="broken = false">
      <Fragile :broken="broken" />
      <!-- Without this slot the fallback is a full-page error placeholder. -->
      <template #fallback="{ error, reset }">
        <ErrorPlaceholder title="This widget failed" :description="error?.message" button-label="Try again" :button-action="reset" />
      </template>
    </ErrorBoundary>
  </div>
</template>
