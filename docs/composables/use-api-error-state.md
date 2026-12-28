---
title: useApiErrorState
---

# useApiErrorState

One place to show a failed request. A backend error can end up in three places: errors on the form's fields, a message in an alert, or a toast. This [[vue:composable|react:hook]] looks at the error and picks, so a screen writes `onError: handleApiError` and nothing else.

## Installation

<Install item="[[vue:composables|react:hooks]]/useApiErrorState" />

It reads the error through [`@masarat-tech/kit-core/utils/apiError`](/utils/api-error) (`resolveApiError`), so a different HTTP client is taught there once, and toasts through `@/utils/toast`.

## Usage

<!--vue-->
```vue
<script setup lang="ts">
  import { useForm } from 'vee-validate';
  import { useApiErrorState } from '@/composables';

  const { setErrors, handleSubmit } = useForm({ validationSchema: schema });
  const { errorMessage, handleApiError, clearError } = useApiErrorState({
    setErrors, // field errors go on the fields
    fallbackField: 'email', // a message with no field ("Wrong password") goes here
  });

  const save = handleSubmit((values) => mutate(values, { onError: handleApiError }));
</script>

<template>
  <Alert v-if="errorMessage">{{ errorMessage }}</Alert>
</template>
```
<!--/vue-->
<!--react-->
```tsx
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { useApiErrorState } from '@/hooks';

function EmailForm() {
  const form = useForm({ resolver: yupResolver(schema) });
  const { errorMessage, handleApiError, clearError } = useApiErrorState({
    form, // field errors go on the fields
    fallbackField: 'email', // a message with no field ("Wrong password") goes here
  });

  const save = form.handleSubmit((values) => mutate(values, { onError: handleApiError }));

  return errorMessage ? <Alert>{errorMessage}</Alert> : null;
}
```
<!--/react-->

[[vue:|react:The hook takes `form` (the `useForm()` result of react-hook-form) and returns plain values. ]]`handleApiError` keeps one identity, so it is safe to pass straight to a mutation.

## What it does with an error

1. A **cancelled** request (an aborted fetch, an Axios cancel) is ignored.
2. Field errors the backend sent for fields the form shows are put on those fields, and the first invalid field is scrolled to and focused.
3. Anything else is a **message**, shown where `display` says:
   - `'alert'`: `errorMessage` holds it, for you to render. This is the default.
   - `'toast'`: shown as an error toast.
   - `'field'`: put under `fallbackField`. This is the default when you set `fallbackField`.

The message is the backend's `message`, else `statusMessages[status]`, else `fallbackMessage`, else the library's default.

```ts
handleApiError(error, { display: 'toast' }); // for this call only
handleApiError(error, 'Could not save the user'); // a string is the fallback message
```

## Options

| Option | |
| --- | --- |
| [[vue:`setErrors`|react:`form`, `setErrors`]] | How to put errors on fields. Without it, every error is a message. |
| `fields`, `schema` | The names of the fields the form shows ([[vue:a list, a ref or getter|react:a list or a function]]), or a Yup schema to read them from. Errors for other names are dropped. Leave both out to keep every field error. |
| `fallbackField`, `display`, `fallbackMessage` | Where a message with no field goes, and what to say when there is nothing to say. |
| `statusMessages` | Messages by status, for when the backend sends none: `{ 403: 'You cannot do this' }`. |
| `focus` | Focus the first invalid field (`true`). |
| `onFieldErrors`, `onMessage` | Callbacks, for logging or a custom display. |
| `ignoreCancelled` | `false` to handle cancelled requests like any error. |

## What it returns

| | |
| --- | --- |
| `errorMessage` | The message for an alert, or `null`. |
| `fieldErrors` | What was put on fields, as flat paths. |
| `status` | The HTTP status of the last error. |
| `hasError` | `true` when there is a message or a field error. |
| `clearError` (`clearFormError`) | Forgets the message and removes the field errors it set. Call it when the user edits the form or closes the alert. |
| `handleApiError(error, overrides?)` | The handler. |
