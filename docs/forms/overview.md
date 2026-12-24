---
title: Forms
---

# Forms

Every field in the kit works the same way: a label, the control, a hint and the validation message, connected to [vee-validate](https://vee-validate.logaretm.com/v4/) by `name`. Learn it once here; each field's page then only covers what is special about it.

<Example name="forms/SignUp" />

Press **Create account** with the form empty, then fill it in. The messages come from the [validation rules](/forms/validation).

## Installation

Install the fields you use; each brings what it needs (`form/shared`, the `ui/form` parts, `vee-validate`):

<Install item="form/input-text form/input-password form/select form/checkbox lib/yup" />

For the schema to plug into the form, also install `@vee-validate/yup` (the forms on this site use it; the kit does not need it):

```sh
pnpm add @vee-validate/yup
```

Once, at startup, so yup's own messages use the same wording as the kit's rules:

```ts
// src/main.ts
import { setupYupLocale } from '@masarat-tech/kit-core/lib/yup';

setupYupLocale();
```

## The `Field` object

```ts
import { Field } from '@/components/form';
```

`Field` holds every field you installed: `Field.Text`, `Field.Password`, `Field.Select`, `Field.DatePicker`… Installing a field adds its line to `src/components/form/index.ts`; removing it takes the line out. The heavy fields (editor, uploads, infinite-scroll select) load on first use and show a skeleton meanwhile, so having them in `Field` costs nothing until a page renders one.

You can also import one field directly, for example `import InputText from '@/components/form/input-text/InputText.vue'`.

## In a form, or alone

A field with **`name`** joins the surrounding `useForm`: the form owns the value, validates it, and the field shows the error under itself. Values arrive in `handleSubmit` already validated.

A field **without `name`** is a plain input with `v-model`: for search boxes and filters that are not submitted.

<Example name="forms/Standalone" />

A field with both keeps your `v-model` variable in step with the form, both ways.

## What every field takes

| Prop | |
| --- | --- |
| `test-id` | Required. Becomes `data-test-id` on the control, so tests find it without relying on text. |
| `name` | Joins the form under this key (dotted paths work: `address.city`). |
| `label` | The label above the field. `required` adds an asterisk (it does not validate; the schema does). |
| `description` | A hint under the field. |
| `container-class` | Classes for the wrapper (label, control, hint), for width or spacing. |
| `v-model` / `default-value` | The value without a form, or an initial value. With a form, prefer the form's `initialValues`. |

Other attributes (`placeholder`, `disabled`, `autocomplete`, `type`…) go to the control.

The `label-action` slot puts something at the end of the label row:

<Example name="forms/LabelAction" />

## Changing every field at once

All fields draw their frame with one file, `src/components/form/shared/FieldShell.vue`: the label, the asterisk, the hint and the error message. Change the label style or move the error there, and every field follows.

Each field folder has two files:

- `Field.vue` (`InputText.vue`, `Select.vue`…) connects the value to the form with `useFieldModel` and wraps the control in `FieldShell`.
- `Base*.vue` is the control alone, with no form logic. Change how a field looks here.

`kit update` replaces these files only while you have not edited them. See [Updating](/docs/updating).

## Text and translation

Components never hard-code user-facing text: each takes it through props (`placeholder`, `labels`…) with English defaults. Pass your translations from `vue-i18n` or any other library:

```vue
<Field.Select :placeholder="t('users.pickRole')" :empty-message="t('common.noResults')" … />
```

Validation messages are translated with one call; see [Validation rules](/forms/validation#translating-messages).
