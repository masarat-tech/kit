---
title: Select
---

# Select

A select over a list you already have: single or multiple, with search, a clear button and disabled options.

<Example name="select/Demo" />

## Installation

<Install item="form/select" />

## Usage

<!--vue-->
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
<!--/vue-->
<!--react-->
```tsx
<Field.Select
  name="country"
  label="Country"
  options={countries}
  optionLabel="label"
  optionValue="value"
  testId="country"
/>
```
<!--/react-->

Options are any objects: `[[vue:option-label|react:optionLabel]]` names the key to show, `[[vue:option-value|react:optionValue]]` the key the field holds. An option with `disabled: true` cannot be picked.

For options that come from the API page by page, use the [infinite-scroll select](/components/infinite-scroll-select).

## Examples

### Searchable

`searchable` adds a search box that filters the options as you type; `[[vue:show-clear|react:showClear]]` adds a button that empties the field. This one lists every country from `@masarat-tech/kit-core/utils/countries`.

<Example name="select/Searchable" />

### Multiple

`multiple` makes the value an array. Past `[[vue:max-selected-labels|react:maxSelectedLabels]]` picks, the field shows "4 items selected" (`[[vue:selected-items-label|react:selectedItemsLabel]]`) instead of every name.

<Example name="select/Multiple" />

### Holding whole objects

`[[vue:option-value|react:optionValue]]` can be a function of the option; the field then holds what it returns.

<Example name="select/Objects" />

### In a form

`rules.oneOf(values)` for a single select, `rules.list({ min, max })` for a multiple one.

<Example name="select/InForm" />

## Text

Every text has a prop with an English default: `placeholder` ("Select.."), `[[vue:search-placeholder|react:searchPlaceholder]]`, `[[vue:empty-message|react:emptyMessage]]` ("No results found"), `[[vue:clear-label|react:clearLabel]]` and `[[vue:remove-label|react:removeLabel]]` (accessible names, `{label}` is filled in), `[[vue:selected-items-label|react:selectedItemsLabel]]` (`{0}` is the count).

## Customizing

`[[vue:Select.vue|react:Select.tsx]]` is built on the `ui/combobox` parts ([[vue:reka-ui's Combobox|react:cmdk and Radix UI's Popover]]). Change the trigger, the list or the chips there. See [Combobox](/components/combobox).

## API

<!--vue-->
<Props file="form/select/Select.vue" />
<!--/vue-->
<!--react-->
<Props item="form/select" type="SelectProps" />
<!--/react-->
