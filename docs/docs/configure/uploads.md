# Uploads

The kit does not know how your files reach storage. You write one function, the **uploader**, and register it.

```ts
import { configureUpload, type FileUploader } from '@/lib/upload';

const uploader: FileUploader = async ({ files }) => {
  const body = new FormData();
  files.forEach((file) => body.append('file', file));
  const response = await http<{ url: string }>('/api/upload/', { method: 'POST', body });
  return response.url;
};

configureUpload({ uploader });
```

The function receives a request (the context you define, plus `files`) and returns the **reference** your API wants afterwards: an id, a key or a url. Presigned urls, multipart, S3, anything: it is your code. The kit provides no uploader helpers on purpose.

## Extra information for the backend

If your backend needs more than the files (the starter sends a `serviceType`), declare it once:

```ts
// src/types/upload.d.ts
declare global {
  interface UploadContext {
    serviceType: string;
  }
}
export {};
```

Forms then pass it as the second argument, and the compiler enforces it:

```ts
const { uploadFormMedia, extractMediaPayload, isUploading } = useFormMedia();
await uploadFormMedia(values, { serviceType: 'PHOTO' }, setFieldValue);
```

Declare nothing and the argument disappears: `uploadFormMedia(values)`.

## What the form gives you

- `uploadFormMedia(values, [context], setFieldValue?)`: uploads every changed file, once. A file that already has a `mediaId` is skipped, so retrying a failed submit never re-uploads.
- `extractMediaPayload(values)`: `{ mediaIdsToAdd, mediaUrlsToRemove }` for your request body. Map the names to your API's in your service.
- `serializeMediaValues(values)`: the alternative when the API takes one id per field.
- `isUploading`: disable the submit button while it is true.

The field value is a `MediaValue`, built with `createMediaValue` (new) or `createMediaValueList` (edit mode).

## Errors

`useUploadImage` shows upload errors through the API error reader. Do not toast them again.
