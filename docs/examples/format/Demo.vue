<script setup lang="ts">
  import { computed, ref } from 'vue';
  import {
    formatCompactNumber,
    formatCurrency,
    formatDate,
    formatDuration,
    formatFileSize,
    formatList,
    formatNumber,
    formatPercentage,
    formatRelativeTime,
    formatStatus,
  } from '@masarat-tech/kit-core/utils/format';

  const locale = ref<'en-US' | 'ar-EG' | 'de-DE'>('en-US');
  const weekAgo = new Date(Date.now() - 7 * 86_400_000);
  const rows = computed(() => {
    const options = { locale: locale.value };
    return [
      ['formatNumber(1234567.891)', formatNumber(1234567.891, options)],
      ['formatCompactNumber(1250000)', formatCompactNumber(1250000, options)],
      ["formatCurrency(1234.5, { currency: 'EGP' })", formatCurrency(1234.5, { ...options, currency: 'EGP' })],
      ['formatPercentage(25.6)', formatPercentage(25.6, options)],
      ["formatDate('2026-03-15')", formatDate('2026-03-15', options)],
      ['formatRelativeTime(weekAgo)', formatRelativeTime(weekAgo, options)],
      ['formatDuration(5400)', formatDuration(5400, options)],
      ['formatFileSize(1572864)', formatFileSize(1572864, options)],
      ["formatList(['Vue', 'Vite', 'Tailwind'])", formatList(['Vue', 'Vite', 'Tailwind'], options)],
      ["formatStatus('HELD_BY_ADMIN')", formatStatus('HELD_BY_ADMIN')],
      ['formatNumber(null)', formatNumber(null, options)],
    ];
  });
</script>

<template>
  <div class="flex w-full flex-col gap-3">
    <div class="flex gap-2">
      <button
        v-for="l in ['en-US', 'ar-EG', 'de-DE'] as const"
        :key="l"
        type="button"
        class="rounded-md border px-3 py-1 text-sm border-border-default"
        :class="{ 'bg-bg-primary-default text-text-base': locale === l }"
        @click="locale = l"
      >
        {{ l }}
      </button>
    </div>
    <table class="w-full text-sm">
      <tbody>
        <tr v-for="[call, result] in rows" :key="call" class="border-b border-border-default">
          <td class="py-2 pe-4 font-mono text-xs">{{ call }}</td>
          <td class="py-2" :dir="locale === 'ar-EG' ? 'rtl' : undefined">{{ result }}</td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
