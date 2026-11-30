<script setup lang="ts">
  import { ref } from 'vue';
  import { Tabs } from '@/components';

  const tabs = [
    { name: 'Overview', routeName: 'overview' },
    { name: 'Members', routeName: 'members' },
    { name: 'Billing', routeName: 'billing' },
  ];
  const active = ref('overview');
</script>

<template>
  <div class="flex flex-col items-center">
    <Tabs v-model="active" :tabs="tabs" />
    <p class="text-text-caption text-sm">Showing the {{ active }} tab</p>
  </div>
</template>
