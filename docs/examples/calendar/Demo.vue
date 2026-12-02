<script setup lang="ts">
  import { ref } from 'vue';
  import { getLocalTimeZone, today, type DateValue } from '@internationalized/date';
  import { Calendar } from '@/components/ui/calendar';

  const day = ref<DateValue>(today(getLocalTimeZone()));
</script>

<template>
  <div class="flex flex-col items-center gap-2">
    <Calendar v-model="day" :min-value="today(getLocalTimeZone())" class="rounded-lg border border-border-default" />
    <p class="text-text-caption text-sm">{{ day?.toString() }}</p>
  </div>
</template>
