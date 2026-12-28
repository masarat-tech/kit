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

[[vue:The dialog renders a `<form>` around its default slot; its Submit button submits it, and `@submit` receives the event. Keep the form in your component with `useForm`, and pass its state in:|react:The dialog renders a `<form>` around its children; its Submit button submits it. Keep the form in your component with `useForm`, and pass it in with `form` and `onSubmit`; the fields inside bind to it:]]

<!--vue-->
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
<!--/vue-->
<!--react-->
```tsx
<FormDialog
  form={form}
  open={isOpen}
  onOpenChange={setIsOpen}
  title="Edit user"
  loading={form.formState.isSubmitting}
  testId="edit-user-dialog"
  onSubmit={save}
>
  <Field.Text name="name" label="Name" testId="name" />
</FormDialog>
```
<!--/react-->

[[vue:where `save = handleSubmit(...)` from `useForm`. Close it in `save` once the request succeeded (`isOpen.value = false`)|react:where `save` receives the validated values. Close it in `save` once the request succeeded (`setIsOpen(false)`)]], so a failed save keeps the user's input.

- `[[vue:is-dirty|react:isDirty]]` enables the submit button; [[vue:pass `meta.dirty` from `useForm`|react:it defaults to the form's own `isDirty`]], or pass `true` to always enable it.
- `dismissable` (`true`) and `[[vue:close-on-escape|react:closeOnEscape]]` (`true`) decide whether a click outside or Esc closes it; turn them off for long forms.
- `[[vue:submit-label|react:submitLabel]]`, `[[vue:cancel-label|react:cancelLabel]]` and `[[vue:submit-variant|react:submitVariant]]` set the buttons; [[vue:`#footer`|react:`footer`]] replaces them.

## API

<!--vue-->
<Props file="form-dialog/FormDialog.vue" />
<!--/vue-->
<!--react-->
<Props item="form-dialog" />
<!--/react-->
