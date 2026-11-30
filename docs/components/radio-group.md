---
title: Radio group
---

# Radio group

A list of options where exactly one is chosen.

<Example name="radio-group/Demo" />

## Installation

<Install item="form/radio-group" />

## Usage

```vue
<Field.RadioGroup name="plan" label="Billing" :options="plans" test-id="billing" />
```

`options` are `{ label, value, disabled? }`; the value is the chosen option's `value`. Arrow keys move between options.

## Examples

### In a form, side by side

<Example name="radio-group/InForm" />

`size` is `small`, `default` or `large`.

## API

<Props file="form/radio-group/RadioGroup.vue" />
