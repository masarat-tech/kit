---
title: Combobox
---

# Combobox

The searchable select that [`Field.Select`](/components/select) and the [infinite-scroll select](/components/infinite-scroll-select) are built on, without a label or form binding. Use it in toolbars and filters; in forms, use the fields.

<Example name="combobox/Demo" />

## Installation

<Install item="ui/combobox" />

## Usage

```vue
<Combobox v-model="framework" :options="frameworks" option-label="name" option-value="name" searchable test-id="framework" />
```

It takes the same options as [`Field.Select`](/components/select#api): `multiple`, `searchable`, `show-clear`, `max-selected-labels` and the texts. Its slots change the parts: `#value` (what the closed field shows), `#chip` (a picked item when `multiple`), `#options` (the whole list) and `#dropdownicon`.

The reka-ui parts it is made of are exported too (`ComboboxRoot`, `ComboboxInput`, `ComboboxContent`, `ComboboxItem`…), for a fully custom one.

## API

<Props file="ui/combobox/Combobox.vue" />
