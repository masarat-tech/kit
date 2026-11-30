---
title: Text field
---

<script setup>
import Demo from '../examples/input-text/Demo.vue';
import InForm from '../examples/input-text/InForm.vue';
import VModel from '../examples/input-text/VModel.vue';
import WithIcon from '../examples/input-text/WithIcon.vue';
import Description from '../examples/input-text/Description.vue';
</script>

# Text field

A text input with its label, hint and validation message. Works inside a form by `name`, or alone with `v-model`.

<Preview>
  <Demo />
  <template #code>

<<< @/examples/input-text/Demo.vue

  </template>
</Preview>

## Installation

<Install item="form/input-text">
<template #manual>

<!--@include: ../.vitepress/generated/files/form__input-text.md-->

</template>
</Install>

It also brings `form/shared` (what every field is built on), `ui/input`, `ui/label`, `ui/form` and `icon`, and installs `vee-validate`.

## Usage

```vue
<script setup lang="ts">
  import { Field } from '@/components/form';
</script>

<template>
  <Field.Text name="email" label="Email" test-id="email" />
</template>
```

`Field` holds every installed field: `Field.Text`, `Field.Password`, `Field.Select`… Installing a field adds its entry to `src/components/form/index.ts`.

## Examples

### In a form

Bind by `name`: the form owns the value and the field shows its error. Rules come from `@/lib/yup` (`kit add lib/yup`). Press **Save** with empty fields, then with a wrong email.

<Preview>
  <InForm />
  <template #code>

<<< @/examples/input-text/InForm.vue

  </template>
</Preview>

::: tip Same wording for every message
Call `setupYupLocale()` from `@/lib/yup` once at startup. Without it, yup's own checks (`required`, `email`) keep yup's wording ("is a required field") next to the kit's.
:::

### Alone, with v-model

For a search or filter input that is not part of a form. Without `name` it is not validated or submitted.

<Preview>
  <VModel />
  <template #code>

<<< @/examples/input-text/VModel.vue

  </template>
</Preview>

A field with both `name` and `v-model` is in the form and keeps your variable in sync, both ways: use it when the component must read or change the value.

### Icons and loading

<Preview>
  <WithIcon />
  <template #code>

<<< @/examples/input-text/WithIcon.vue

  </template>
</Preview>

### Hint and disabled

`description` shows a hint under the field. Attributes such as `disabled`, `placeholder`, `type` or `autocomplete` go to the input.

<Preview>
  <Description />
  <template #code>

<<< @/examples/input-text/Description.vue

  </template>
</Preview>

## Customizing

The field is two files in `src/components/form/input-text/`:

- `InputText.vue` connects the value to the form (`useFieldModel`) and wraps the input in `FieldShell`, which draws the label, hint and error for every field.
- `BaseInputText.vue` is the input itself: change its look here.

To change how every field shows its label or error, edit `src/components/form/shared/FieldShell.vue` once.

## API

<Props file="form/input-text/InputText.vue" />

Also from the field shell: `required` (adds the asterisk) and `id`. Any other attribute goes to the `<input>`.
