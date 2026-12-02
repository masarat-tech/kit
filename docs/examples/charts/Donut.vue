<script setup lang="ts">
  import { DonutChart } from '@/components/ui/chart-donut';

  const allocation = [
    { asset: 'Equities', share: 45 },
    { asset: 'Bonds', share: 25 },
    { asset: 'Real estate', share: 18 },
    { asset: 'Cash', share: 12 },
  ];
</script>

<template>
  <DonutChart
    :data="allocation"
    index="asset"
    category="share"
    :colors="['var(--color-primary-500)', 'var(--color-info-500)', 'var(--color-success-500)', 'var(--color-warning-500)']"
    :value-formatter="(value) => `${value}%`"
    class="h-64 w-full max-w-md"
  >
    <template #center>
      <div class="flex flex-col items-center">
        <span class="text-2xl font-bold">100%</span>
        <span class="text-text-caption text-xs">Portfolio</span>
      </div>
    </template>
  </DonutChart>
</template>
