# API errors

`utils/apiError` is the one place that understands your backend's error body. It has a default that reads both Axios errors (`err.response.data`) and ofetch errors (`err.data`).

```ts
getApiErrorMessage(err);   // the message to show, or a fallback
getApiFieldErrors(err);    // { field: 'message' } to put on a form, or undefined
getApiError(err);          // the raw body
```

## The body it reads

```ts
interface ApiErrorBody {
  message?: string;
  errors?: Record<string, string | string[]>;
}
```

Nested errors are flattened to dotted paths, so `{ address: { city: ['required'] } }` becomes `address.city`.

## Teaching it your client

If your client or your error shape is different, register a reader. It returns `undefined` when the error is not an HTTP error at all, and `{ body: undefined }` when it is but has no body (a network failure).

```ts
import { setApiErrorReader, type ApiErrorReader } from '@/utils/apiError';

// Django REST: { field: ['message'] } and { detail }
const drfErrorReader: ApiErrorReader = (err) => {
  if (!(err instanceof FetchError)) return undefined;
  const { detail, ...fields } = (err.data ?? {}) as Record<string, unknown>;
  return {
    body: {
      message: typeof detail === 'string' ? detail : 'Please fix the highlighted fields.',
      errors: fields as Record<string, string[]>,
    },
  };
};

setApiErrorReader(drfErrorReader);
```

`resetApiErrorReader()` restores the default for tests.
