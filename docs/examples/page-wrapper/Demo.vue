<script setup lang="ts">
  import { Button, PageWrapper } from '@/components';
</script>

<template>
  <PageWrapper title="Customers" subtitle="Everyone who bought from you this year" class="w-full border border-border-default">
    <template #actions>
      <div class="flex gap-2">
        <Button icon="hugeicons--add-01" test-id="new-customer">New customer</Button>
        <Button kind="outline" icon="hugeicons--download-04" test-id="export">Export</Button>
      </div>
    </template>
    <div class="text-text-caption px-6 pb-6 text-sm">The page content: a table, cards, a form…</div>
  </PageWrapper>
</template>
