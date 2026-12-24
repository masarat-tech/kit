<script setup lang="ts">
  import { StatusBadge } from '@/components';
  import { formatStatus } from '@masarat-tech/kit-core/utils/format';

  // The API sends codes; map each to a variant once, and format the code for display.
  const VARIANT = { PENDING_REVIEW: 'primary', APPROVED: 'success', REJECTED_BY_ADMIN: 'danger' } as const;
  const orders = [
    { id: 1, status: 'PENDING_REVIEW' },
    { id: 2, status: 'APPROVED' },
    { id: 3, status: 'REJECTED_BY_ADMIN' },
  ] as const;
</script>

<template>
  <div class="flex flex-wrap gap-3">
    <StatusBadge v-for="order in orders" :key="order.id" :variant="VARIANT[order.status]">{{ formatStatus(order.status) }}</StatusBadge>
  </div>
</template>
