---
title: Uploads
---

# Uploads

How files reach your storage is the one part of the upload flow that differs per project. The kit asks for it once: a function that takes files and resolves to the reference your API wants (an id, a key or a URL). The fields, [`useFormMedia`](/composables/use-form-media) and the validation rule do the rest.

## Installation

<Install item="lib/upload" />

It has no dependencies. `[[vue:composables|react:hooks]]/useFormMedia` brings it.

## Your uploader

```ts
// src/[[vue:main.ts|react:main.tsx]]
import { configureUpload } from '@masarat-tech/kit-core/lib/upload';

configureUpload({ uploader: myUploader });
```

A `FileUploader` is `(request) => Promise<string>`; `request.files` holds the files. Some common ones:

```ts
import type { FileUploader } from '@masarat-tech/kit-core/lib/upload';

// One endpoint that takes multipart form data and answers { id }
export const multipartUploader: FileUploader = async ({ files }) => {
  const body = new FormData();
  files.forEach((file) => body.append('files', file));
  const { data } = await api.post<{ id: string }>('/media', body);
  return data.id;
};

// Presigned URLs (S3, R2, GCS): ask the API where to put each file, PUT it there, return the media id
export const presignedUploader: FileUploader = async ({ files }) => {
  const { data } = await api.post<{ mediaId: string; urls: string[] }>('/media/presign', {
    files: files.map((file) => ({ size: file.size, type: file.type })),
  });
  // A bare fetch: the API client's auth header would make the storage reject the request.
  await Promise.all(files.map((file, i) => fetch(data.urls[i], { method: 'PUT', body: file })));
  return data.mediaId;
};
```

The value it resolves to lands in the field's `mediaId`, and from there in `extractMediaPayload` or `serializeMediaValues`. A failed upload rejects, the form shows an error toast, and the submit stops.

## Extra upload fields

When your backend needs more than the files (a service type, a folder), declare it once:

```ts
// src/types/upload.d.ts
declare global {
  interface UploadContext {
    serviceType: 'AVATAR' | 'DOCUMENT';
  }
}
export {};
```

TypeScript then requires it where forms upload, `uploadFormMedia(values, { serviceType: 'AVATAR' }, [[vue:setFieldValue|react:form.setValue]])`, and your uploader receives it: `({ files, serviceType }) => …`. Leave `UploadContext` empty when your backend needs nothing else.

## What the backend still checks

`[[vue:allowed-types|react:allowedTypes]]`, `[[vue:max-size-mb|react:maxSizeMb]]` and `rules.media()` give quick feedback; they are not security. Your API checks the type and size again.
