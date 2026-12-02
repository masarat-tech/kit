<script setup lang="ts">
  import { Icon } from '@/components';

  const icons = ['hugeicons--home-01', 'hugeicons--user', 'hugeicons--settings-02', 'hugeicons--search-01', 'hugeicons--notification-03', 'hugeicons--delete-02'];
</script>

<template>
  <div class="flex flex-col items-center gap-6">
    <div class="flex gap-6">
      <Icon v-for="icon in icons" :key="icon" :icon="icon" size="xl" />
    </div>
    <div class="flex items-end gap-6">
      <Icon icon="hugeicons--star" size="sm" />
      <Icon icon="hugeicons--star" />
      <Icon icon="hugeicons--star" size="lg" />
      <Icon icon="hugeicons--star" size="2xl" class="text-text-warning" />
    </div>
  </div>
</template>
