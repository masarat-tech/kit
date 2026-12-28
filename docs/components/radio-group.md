---
title: Radio group
---

# Radio group

A list of options where exactly one is chosen.

<Example name="radio-group/Demo" />

## Installation

<Install item="form/radio-group" />

## Usage

<!--vue-->
```vue
<Field.RadioGroup name="plan" label="Billing" :options="plans" test-id="billing" />
```
<!--/vue-->
<!--react-->
```tsx
<Field.RadioGroup name="plan" label="Billing" options={plans} testId="billing" />
```
<!--/react-->

`options` are `{ label, value, disabled? }`; the value is the chosen option's `value`. Arrow keys move between options.

## Examples

### In a form, side by side

<Example name="radio-group/InForm" />

`size` is `small`, `default` or `large`.

## API

<!--vue-->
<Props file="form/radio-group/RadioGroup.vue" />
<!--/vue-->
<!--react-->
<Props item="form/radio-group" type="RadioGroupProps" />
<!--/react-->
