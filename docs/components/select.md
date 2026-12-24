---
title: Select
---

# Select

A select over a list you already have: single or multiple, with search, a clear button and disabled options.

<Example name="select/Demo" />

## Installation

<Install item="form/select" />

## Usage

```vue
<Field.Select
  name="country"
  label="Country"
  :options="countries"
  option-label="label"
  option-value="value"
  test-id="country"
/>
```

Options are any objects: `option-label` names the key to show, `option-value` the key the field holds. An option with `disabled: true` cannot be picked.

For options that come from the API page by page, use the [infinite-scroll select](/components/infinite-scroll-select).

## Examples

### Searchable

`searchable` adds a search box that filters the options as you type; `show-clear` adds a button that empties the field. This one lists every country from `@masarat-tech/kit-core/utils/countries`.

<Example name="select/Searchable" />

### Multiple

`multiple` makes the value an array. Past `max-selected-labels` picks, the field shows "4 items selected" (`selected-items-label`) instead of every name.

<Example name="select/Multiple" />

### Holding whole objects

`option-value` can be a function of the option; the field then holds what it returns.

<Example name="select/Objects" />

### In a form

`rules.oneOf(values)` for a single select, `rules.list({ min, max })` for a multiple one.

<Example name="select/InForm" />

## Text

Every text has a prop with an English default: `placeholder` ("Select.."), `search-placeholder`, `empty-message` ("No results found"), `clear-label` and `remove-label` (accessible names, `{label}` is filled in), `selected-items-label` (`{0}` is the count).

## Customizing

`Select.vue` is built on the `ui/combobox` parts (reka-ui's Combobox). Change the trigger, the list or the chips there. See [Combobox](/components/combobox).

## API

<Props file="form/select/Select.vue" />
