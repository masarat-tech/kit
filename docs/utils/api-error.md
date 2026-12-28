---
title: API errors
---

# API errors

Reads the message and the field errors out of whatever your HTTP client throws, so components never dig into `error.response.data`.

## Installation

<Install item="utils/apiError" />

## Usage

```ts
import { applyApiErrorToForm, getApiErrorMessage, getApiFieldErrors } from '@masarat-tech/kit-core/utils/apiError';

getApiErrorMessage(error);             // "Email already taken", or "Something went wrong. Please try again."
getApiErrorMessage(error, 'Could not save'); // your own fallback
getApiFieldErrors(error);              // { email: 'Email already taken', 'items[0].qty': 'Too many' }
```

It reads this body by default (Axios `error.response.data`, or ofetch `error.data`):

```json
{ "message": "The given data was invalid.", "errors": { "email": ["Email already taken"], "items": [{ "qty": "Too many" }] } }
```

Nested `errors` are flattened into field paths (`items[0].qty`) that [[vue:vee-validate|react:react-hook-form]] understands.

## Server errors on form fields

<!--vue-->
```ts
const { handleSubmit, setErrors } = useForm({ … });

const save = handleSubmit(async (values) => {
  try {
    await api.post('/users', values);
  } catch (error) {
    applyApiErrorToForm(error, setErrors, 'email');
  }
});
```
<!--/vue-->
<!--react-->
```ts
import { setFormErrors } from '@/utils/formErrors';

const form = useForm({ … });

const save = form.handleSubmit(async (values) => {
  try {
    await api.post('/users', values);
  } catch (error) {
    applyApiErrorToForm(error, setFormErrors(form.setError), 'email');
  }
});
```
<!--/react-->

[[vue:|react:`setFormErrors` (from `utils/formErrors`, installed with the form pieces) turns react-hook-form's `setError` into the `{ field: message }` setter `applyApiErrorToForm` expects. ]]

Field errors go under their fields. A message that names no field goes under the field you name last (`email` here), so a sign-in error like "Wrong email or password" shows by the form instead of in a toast.

## Everything in one call

`resolveApiError(error, { fields, fallbackMessage, statusMessages })` reads a failed request once: `cancelled` (an aborted request, show nothing), `status`, a `message` that is always set (the backend's, else `statusMessages[status]`, else the fallback) and the `fieldErrors` that belong to the form (names outside `fields` are dropped). It decides nothing about where to show them: [`useApiErrorState`](/composables/use-api-error-state) does that.

## Another HTTP client

Teach it once where your client keeps the body:

```ts
import { setApiErrorReader } from '@masarat-tech/kit-core/utils/apiError';

// ky: error.response is a Response; read the JSON body beforehand in a hook and keep it on error.body
setApiErrorReader((error) => (error instanceof HTTPError ? { body: error.body } : undefined));
```

Return `undefined` for errors that are not HTTP errors, and `{ body: undefined }` for HTTP errors without a body (a network failure). If your error body uses other names (`detail` instead of `message`), map them here.
