---
title: Date picker
---

# Date picker

A date field that opens a calendar. It shows the date in a readable format and holds a `Date`.

<Example name="date-picker/Demo" />

## Installation

<Install item="form/date-picker" />

It installs `dayjs` (display format) and `@internationalized/date` (the calendar).

## Usage

<!--vue-->
```vue
<Field.DatePicker name="startDate" label="Start date" test-id="start" />
```
<!--/vue-->
<!--react-->
```tsx
<Field.DatePicker name="startDate" label="Start date" testId="start" />
```
<!--/react-->

The value is a `Date` at local midnight, or `null` before a date is picked. The field also accepts an ISO string from the API (`'2026-03-01'`) as its initial value.

## Examples

### Limits and format

`[[vue:min-date|react:minDate]]` and `[[vue:max-date|react:maxDate]]` disable the days outside the range. `[[vue:date-format|react:dateFormat]]` is a [dayjs format](https://day.js.org/docs/en/display/format) for what the field shows (`DD MMM, YYYY` by default); it does not change the value. `rules.date({ min, max, future, past })` checks the same on submit.

<Example name="date-picker/Range" />

::: tip Sending dates to the API
Turn the `Date` into what your API takes when you submit, for example `dayjs(values.meeting).format('YYYY-MM-DD')` for a date without time. Show dates with `formatDate` from [Formatting](/utils/format).
:::

## Customizing

`[[vue:BaseDatePicker.vue|react:BaseDatePicker.tsx]]` puts the `ui/calendar` in a `ui/popover`. The calendar alone is on [Calendar](/components/calendar).

## API

<!--vue-->
<Props file="form/date-picker/DatePicker.vue" />
<!--/vue-->
<!--react-->
<Props item="form/date-picker" type="DatePickerProps" />
<!--/react-->
