---
title: Form dialog
---

# Form dialog

A dialog that holds a form: a title, your fields, and Cancel and Submit buttons wired to the form.

<Example name="form-dialog/Demo" />

Change a field: **Save** is disabled until something changed, and shows a spinner while saving.

## Installation

<Install item="form-dialog" />

## Usage

The dialog renders a `<form>` around its default slot; its Submit button submits it, and `@submit` receives the event. Keep the form in your component with `useForm`, and pass its state in:

```vue
<FormDialog
  v-model:open="isOpen"
  title="Edit user"
  :is-dirty="meta.dirty"
  :loading="isSubmitting"
  test-id="edit-user-dialog"
  @submit="save"
>
  <Field.Text name="name" label="Name" test-id="name" />
</FormDialog>
```

where `save = handleSubmit(...)` from `useForm`. Close it in `save` once the request succeeded (`isOpen.value = false`), so a failed save keeps the user's input.

- `is-dirty` enables the submit button; pass `meta.dirty` from `useForm`, or `true` to always enable it.
- `dismissable` (`true`) and `close-on-escape` (`true`) decide whether a click outside or Esc closes it; turn them off for long forms.
- `submit-label`, `cancel-label` and `submit-variant` set the buttons; `#footer` replaces them.

## API

<Props file="form-dialog/FormDialog.vue" />
