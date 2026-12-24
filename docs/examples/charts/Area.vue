<script setup lang="ts">
  import { AreaChart } from '@/components/ui/chart-area';
  import { formatCompactNumber } from '@masarat-tech/kit-core/utils/format';

  const visits = [
    { month: 'Jan', desktop: 1860, mobile: 800 },
    { month: 'Feb', desktop: 3050, mobile: 2000 },
    { month: 'Mar', desktop: 2370, mobile: 1200 },
    { month: 'Apr', desktop: 730, mobile: 1900 },
    { month: 'May', desktop: 2090, mobile: 1300 },
    { month: 'Jun', desktop: 2140, mobile: 1400 },
  ];
</script>

<template>
  <AreaChart
    :data="visits"
    index="month"
    :categories="['desktop', 'mobile']"
    :colors="['var(--color-primary-500)', 'var(--color-success-500)']"
    :y-formatter="(tick) => formatCompactNumber(Number(tick))"
    class="h-72 w-full"
  />
</template>
