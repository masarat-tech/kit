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

```vue
<Field.Phone name="phone" label="Phone" default-country="EG" test-id="phone" />
```

The value is the dial code followed by the digits typed (`+201001234567`), or `''` when empty: the international form APIs and `rules.phone()` expect. `default-country` is the country picked at first (`US`); a value that already has a dial code picks its own country.

## Examples

### In a form

`rules.phone()` checks the number is valid for its country. Show a stored number with `formatPhone` from [Formatting](/utils/format).

<Example name="phone/InForm" />

## Text

`placeholder` and `labels`: `searchCountry`, `noCountries` and `clear` (the clear button's accessible name). `show-clear` adds the clear button.

## API

<Props file="form/phone/PhoneInput.vue" />
