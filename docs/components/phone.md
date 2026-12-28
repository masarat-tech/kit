---
title: Phone
---

# Phone

A phone field with a searchable country picker. It holds the full international number, ready to send and to validate.

<Example name="phone/Demo" />

## Installation

<Install item="form/phone" />

It installs `libphonenumber-js` and brings `utils/countries` (country names, dial codes and flags).

## Usage

<!--vue-->
```vue
<Field.Phone name="phone" label="Phone" default-country="EG" test-id="phone" />
```
<!--/vue-->
<!--react-->
```tsx
<Field.Phone name="phone" label="Phone" defaultCountry="EG" testId="phone" />
```
<!--/react-->

The value is the dial code followed by the digits typed (`+201001234567`), or `''` when empty: the international form APIs and `rules.phone()` expect. `[[vue:default-country|react:defaultCountry]]` is the country picked at first (`US`); a value that already has a dial code picks its own country.

## Examples

### In a form

`rules.phone()` checks the number is valid for its country. Show a stored number with `formatPhone` from [Formatting](/utils/format).

<Example name="phone/InForm" />

## Text

`placeholder` and `labels`: `searchCountry`, `noCountries` and `clear` (the clear button's accessible name). `[[vue:show-clear|react:showClear]]` adds the clear button.

## API

<!--vue-->
<Props file="form/phone/PhoneInput.vue" />
<!--/vue-->
<!--react-->
<Props item="form/phone" type="PhoneInputProps" />
<!--/react-->
