<script setup lang="ts">
  import { Button, Tooltip } from '@/components';
</script>

<template>
  <div class="flex gap-4">
    <Tooltip>
      <template #trigger>
        <Button kind="outline" size="icon" icon="hugeicons--settings-02" aria-label="Settings" test-id="settings" />
      </template>
      Settings
    </Tooltip>
    <Tooltip>
      <template #trigger>
        <Button kind="outline" size="icon" icon="hugeicons--share-08" aria-label="Share" test-id="share" />
      </template>
      Share with your team
    </Tooltip>
  </div>
</template>
