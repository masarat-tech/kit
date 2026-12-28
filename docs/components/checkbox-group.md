---
title: Checkbox group
---

# Checkbox group

A list of checkboxes whose value is the array of the checked options' values.

<Example name="checkbox-group/Demo" />

## Installation

<Install item="form/checkbox-group" />

## Usage

<!--vue-->
```vue
<Field.CheckboxGroup name="channels" label="Notify me by" :options="channels" test-id="channels" />
```
<!--/vue-->
<!--react-->
```tsx
<Field.CheckboxGroup name="channels" label="Notify me by" options={channels} testId="channels" />
```
<!--/react-->

`options` are `{ label, value, disabled? }`. An untouched group submits `[]`.

## Examples

### In a form, side by side

`layout="horizontal"` lays the options in a row. `rules.list({ min, max })` limits how many are checked; a required list needs one at least.

<Example name="checkbox-group/InForm" />

`size` and `shape` work as on the [checkbox](/components/checkbox#sizes-and-shape).

## API

<!--vue-->
<Props file="form/checkbox-group/CheckboxGroup.vue" />
<!--/vue-->
<!--react-->
<Props item="form/checkbox-group" type="CheckboxGroupProps" />
<!--/react-->
