---
title: Text field
---

# Text field

A text input with its label, hint and validation message. Works inside a form by `name`, or alone with `[[vue:v-model|react:value]]`.

<Example name="input-text/Demo" />

## Installation

<Install item="form/input-text" />

It also brings `form/shared` (what every field is built on), `ui/input`, `ui/label`, `ui/form` and `icon`, and installs `[[vue:vee-validate|react:react-hook-form]]`.

## Usage

<!--vue-->
```vue
<script setup lang="ts">
  import { Field } from '@/components/form';
</script>

<template>
  <Field.Text name="email" label="Email" test-id="email" />
</template>
```
<!--/vue-->
<!--react-->
```tsx
import { Field } from '@/components/form';

export function EmailField() {
  return <Field.Text name="email" label="Email" testId="email" />;
}
```
<!--/react-->

`Field` holds every installed field: `Field.Text`, `Field.Password`, `Field.Select`… Installing a field adds its entry to `src/components/form/index.ts`.

## Examples

### In a form

Bind by `name`: the form owns the value and the field shows its error. Rules come from `@masarat-tech/kit-core/lib/yup` (`kit add lib/yup`). Press **Save** with empty fields, then with a wrong email.

<Example name="input-text/InForm" />

::: tip Same wording for every message
Call `setupYupLocale()` from `@masarat-tech/kit-core/lib/yup` once at startup. Without it, yup's own checks (`required`, `email`) keep yup's wording ("is a required field") next to the kit's.
:::

### Alone, with [[vue:v-model|react:value]]

For a search or filter input that is not part of a form. Without `name` it is not validated or submitted.

<Example name="input-text/VModel" />

A field with both `name` and `[[vue:v-model|react:value]]` is in the form and keeps your variable in sync, both ways: use it when the component must read or change the value.

### Icons and loading

<Example name="input-text/WithIcon" />

### Hint and disabled

`description` shows a hint under the field. Attributes such as `disabled`, `placeholder`, `type` or `autocomplete` go to the input.

<Example name="input-text/Description" />

## Customizing

The field is two files in `src/components/form/input-text/`:

- `[[vue:InputText.vue|react:InputText.tsx]]` connects the value to the form (`useFieldModel`) and wraps the input in `FieldShell`, which draws the label, hint and error for every field.
- `[[vue:BaseInputText.vue|react:BaseInputText.tsx]]` is the input itself: change its look here.

To change how every field shows its label or error, edit `[[vue:src/components/form/shared/FieldShell.vue|react:src/components/form/shared/FieldShell.tsx]]` once.

## API

<!--vue-->
<Props file="form/input-text/InputText.vue" />
<!--/vue-->
<!--react-->
<Props item="form/input-text" type="InputTextProps" />
<!--/react-->

Also from the field shell: `required` (adds the asterisk) and `id`. Any other attribute goes to the `<input>`.
