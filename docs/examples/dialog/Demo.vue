<script setup lang="ts">
  import { Button, Dialog, DialogClose } from '@/components';
</script>

<template>
  <Dialog title="Share this report" description="Anyone with the link can view it.">
    <template #trigger>
      <Button kind="outline" icon="hugeicons--share-08" test-id="share">Share</Button>
    </template>
    <p class="text-text-default text-sm">https://example.com/reports/q1-2026</p>
    <template #footer>
      <DialogClose as-child>
        <Button test-id="done">Done</Button>
      </DialogClose>
    </template>
  </Dialog>
</template>
