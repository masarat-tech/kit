<script setup lang="ts">
  import { Button, Popover } from '@/components';
  import { Field } from '@/components/form';
</script>

<template>
  <Popover>
    <template #trigger>
      <Button kind="outline" icon="hugeicons--filter" test-id="filters">Filters</Button>
    </template>
    <div class="flex w-64 flex-col gap-3 p-1">
      <p class="font-medium">Filter orders</p>
      <Field.Switch label="Only unpaid" test-id="unpaid" />
      <Field.Switch label="Include archived" test-id="archived" />
    </div>
  </Popover>
</template>
