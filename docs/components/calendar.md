---
title: Calendar
---

# Calendar

A month calendar to pick a date, with keyboard navigation and limits. The [date picker](/components/date-picker) puts it in a popover for forms.

<Example name="calendar/Demo" />

## Installation

<Install item="ui/calendar" />

It installs [[vue:`@internationalized/date`|react:`react-day-picker`]].

## Usage

<!--vue-->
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
<!--/vue-->
<!--react-->
```tsx
import { useState } from 'react';
import { Calendar } from '@/components/ui/calendar';

export function Picker() {
  const [day, setDay] = useState<Date | undefined>(new Date());

  return <Calendar mode="single" selected={day} onSelect={setDay} minDate={new Date()} />;
}
```
<!--/react-->

<!--vue-->
Its value is a `DateValue` from `@internationalized/date` (`day.toString()` is `2026-03-01`; `day.toDate(getLocalTimeZone())` a `Date`). `min-value`, `max-value` and `is-date-disabled` limit the choice; `number-of-months` shows several months; `locale` and `week-starts-on` follow your users. Props are [reka-ui's Calendar](https://reka-ui.com/docs/components/calendar).
<!--/vue-->
<!--react-->
Its value is a `Date` (`mode="single"`), a list of dates (`"multiple"`) or a `{ from, to }` range (`"range"`). `minDate`, `maxDate` and `disabled` limit the choice; `numberOfMonths` shows several months; `locale` and `weekStartsOn` follow your users; `layout` turns the month and year into dropdowns. Props are [react-day-picker's DayPicker](https://daypicker.dev/api/interfaces/PropsBase).
<!--/react-->

## API

<!--vue-->
<Props file="ui/calendar/Calendar.vue" />
<!--/vue-->
<!--react-->
<Props item="ui/calendar" type="CalendarProps" />
<!--/react-->
