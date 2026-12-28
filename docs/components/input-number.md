---
title: Number
---

# Number

A number field with − and + steppers, keyboard arrows, limits, and locale formatting (currency, percent, units) while the value stays a plain number.

<Example name="input-number/Demo" />

## Installation

<Install item="form/input-number" />

## Usage

<!--vue-->
```vue
<Field.Number name="quantity" label="Quantity" :min="1" :max="10" test-id="quantity" />
```
<!--/vue-->
<!--react-->
```tsx
<Field.Number name="quantity" label="Quantity" min={1} max={10} testId="quantity" />
```
<!--/react-->

The value is a `number` (or `undefined` when empty), never a formatted string.

## Examples

### Formats

`[[vue:format-options|react:formatOptions]]` takes any [`Intl.NumberFormat` options](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/NumberFormat/NumberFormat#options). The field shows the formatted text and holds the number. `step` is how much the steppers and arrow keys add. `[[vue:hide-steppers|react:hideSteppers]]` removes the buttons.

<Example name="input-number/Formats" />

### In a form

With rules from `@masarat-tech/kit-core/lib/yup`: `rules.number({ min, max, integer })`, `rules.positiveNumber()`, `rules.percentage()` or `rules.price({ decimals })`. `icon` puts an icon in the field (left by default, `[[vue:icon-position="right"|react:iconPosition="right"]]`).

<Example name="input-number/InForm" />

::: tip Decimals
By default `Intl.NumberFormat` rounds to 3 decimals. For prices with more, pass `[[vue::format-options="{ maximumFractionDigits: 4 }"|react:formatOptions with { maximumFractionDigits: 4 }]]`; `rules.price({ decimals: 4 })` then checks it.
:::

## Customizing

`[[vue:BaseInputNumber.vue|react:BaseInputNumber.tsx]]` builds the field from the `ui/number-field` parts (`NumberField`, `NumberFieldInput`, `NumberFieldIncrement`, `NumberFieldDecrement`), which you can also use alone. See [Field primitives](/components/field-primitives).

## API

<!--vue-->
<Props file="form/input-number/InputNumber.vue" />
<!--/vue-->
<!--react-->
<Props item="form/input-number" type="InputNumberProps" />
<!--/react-->
