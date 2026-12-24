<script setup lang="ts">
  import { Button, ConfirmDialog } from '@/components';
  import { success } from '@/utils/toast';
</script>

<template>
  <ConfirmDialog
    title="Archive this project?"
    description="It leaves the dashboard. You can restore it from Settings."
    icon="hugeicons--archive"
    confirm-label="Archive"
    test-id="archive-project"
    @confirm="success('Project archived')"
  >
    <template #trigger>
      <Button kind="outline" test-id="archive">Archive project</Button>
    </template>
  </ConfirmDialog>
</template>
