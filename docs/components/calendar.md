---
title: Calendar
---

# Calendar

A month calendar to pick a date, with keyboard navigation and limits. The [date picker](/components/date-picker) puts it in a popover for forms.

<Example name="calendar/Demo" />

## Installation

<Install item="ui/calendar" />

It installs `@internationalized/date`.

## Usage

```vue
<script setup lang="ts">
  import { getLocalTimeZone, today, type DateValue } from '@internationalized/date';
  import { Calendar } from '@/components/ui/calendar';

  const day = ref<DateValue>(today(getLocalTimeZone()));
</script>

<template>
  <Calendar v-model="day" :min-value="today(getLocalTimeZone())" />
</template>
```

Its value is a `DateValue` from `@internationalized/date` (`day.toString()` is `2026-03-01`; `day.toDate(getLocalTimeZone())` a `Date`). `min-value`, `max-value` and `is-date-disabled` limit the choice; `number-of-months` shows several months; `locale` and `week-starts-on` follow your users. Props are [reka-ui's Calendar](https://reka-ui.com/docs/components/calendar).

## API

<Props file="ui/calendar/Calendar.vue" />
