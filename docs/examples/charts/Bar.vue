<script setup lang="ts">
  import { BarChart } from '@/components/ui/chart-bar';
  import { formatCurrency } from '@masarat-tech/kit-core/utils/format';

  const cashflow = [
    { quarter: 'Q1', deposits: 42000, withdrawals: 18000 },
    { quarter: 'Q2', deposits: 51000, withdrawals: 26000 },
    { quarter: 'Q3', deposits: 38000, withdrawals: 30000 },
    { quarter: 'Q4', deposits: 61000, withdrawals: 22000 },
  ];
</script>

<template>
  <BarChart
    :data="cashflow"
    index="quarter"
    :categories="['deposits', 'withdrawals']"
    :colors="['var(--color-primary-500)', 'var(--color-danger-500)']"
    :y-formatter="(tick) => formatCurrency(Number(tick), { currency: 'USD', maximumFractionDigits: 0 })"
    class="h-72 w-full"
  />
</template>
