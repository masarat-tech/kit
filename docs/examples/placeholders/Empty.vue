<script setup lang="ts">
  import { Button, EmptyPlaceholder } from '@/components';
</script>

<template>
  <EmptyPlaceholder icon="hugeicons--folder-01" title="No projects yet" description="Projects you create or join show up here.">
    <template #action>
      <Button icon="hugeicons--add-01" test-id="new-project">New project</Button>
    </template>
  </EmptyPlaceholder>
</template>
