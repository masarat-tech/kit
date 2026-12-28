---
title: useFormMedia
---

# useFormMedia

Uploads the files of a form when it is submitted, and turns the upload fields into what your API takes. It is the one upload flow for [`Field.ImageUpload`](/components/image-upload) and [`Field.FileUpload`](/components/file-upload).

## Installation

<Install item="[[vue:composables|react:hooks]]/useFormMedia" />

It brings `[[vue:composables|react:hooks]]/useUploadImage`, `lib/upload` and `utils/media`. Set your uploader once with `configureUpload` ([Uploads](/lib/upload)).

## Usage

```ts
import { useForm } from '[[vue:vee-validate|react:react-hook-form]]';
import { useFormMedia } from '@/[[vue:composables|react:hooks]]';

[[vue:const { handleSubmit, setFieldValue } = useForm({ … });|react:const form = useForm({ … });]]
const { uploadFormMedia, extractMediaPayload, isUploading } = useFormMedia();

const submit = [[vue:handleSubmit|react:form.handleSubmit]](async (values) => {
  await uploadFormMedia(values, undefined, [[vue:setFieldValue|react:form.setValue]]);  // 1. upload new files
  const { mediaIdsToAdd, mediaUrlsToRemove } = extractMediaPayload(values);  // 2. what changed
  await api.post('/products', { ...values, mediaIdsToAdd, mediaUrlsToRemove });  // 3. save
});
```

1. **`uploadFormMedia(values, context?, setFieldValue?)`** finds every media value in the form (nested and in lists), uploads the new files in parallel, and stores each returned id back in the form. A retried submit does not upload them again. `context` is what your backend needs besides the files (see [`UploadContext`](/lib/upload#extra-upload-fields)).
2. **`extractMediaPayload(values)`** gives `mediaIdsToAdd` (uploaded ids) and `mediaUrlsToRemove` (saved files the user removed). `{ usePayloadItems: true }` makes the ids `{ id, key }` pairs, with the field each came from.
3. Or **`serializeMediaValues(values)`**: every media field becomes one id (new) or URL (kept), for APIs that take `photo: "<id>"`.

`isUploading` is `true` while files upload: disable the submit button meanwhile.

## Editing saved files

Start the fields from what the API returned:

```ts
import { createMediaValue, createMediaValueList } from '@/[[vue:composables|react:hooks]]';

useForm({
  [[vue:initialValues|react:defaultValues]]: {
    photo: createMediaValue(product.photoUrl),
    attachments: createMediaValueList(product.files.map((f) => ({ url: f.url, fileName: f.name }))),
  },
});
```

Full examples: [image upload](/components/image-upload#editing-a-profile) and [file upload](/components/file-upload#submitting-and-editing-what-was-saved).
