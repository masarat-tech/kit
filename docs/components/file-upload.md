---
title: File upload
---

# File upload

A field for one or more files, with type and size checks and a list of what was picked. Files are uploaded when the form is submitted, not when they are picked.

<Example name="file-upload/Demo" />

## Installation

<Install item="form/file-upload" />

To upload on submit, add [`useFormMedia`](/composables/use-form-media) too, and plug in your storage once with `configureUpload` (see [Uploads](/lib/upload)):

<Install item="[[vue:composables|react:hooks]]/useFormMedia" />

## Usage

<!--vue-->
```vue
<Field.FileUpload name="attachments" label="Attachments" :max-files="3" test-id="attachments" />
```
<!--/vue-->
<!--react-->
```tsx
<Field.FileUpload name="attachments" label="Attachments" maxFiles={3} testId="attachments" />
```
<!--/react-->

- `[[vue:allowed-types|react:allowedTypes]]` takes MIME types (`DOCUMENT_TYPES`, `IMAGE_TYPES` and `VIDEO_TYPES` in `@/components/form/shared/fileTypes` name the usual ones). The defaults are common document types.
- `[[vue:max-files|react:maxFiles]]` and `[[vue:max-size-mb|react:maxSizeMb]]` limit the count and the size of each file. A file that fails a check is refused with a toast.
- The value is a `MediaValue[]`: each item holds the picked `File` (before upload), the uploaded id (after), or the server URL of an existing file.

## Drag and drop

The whole field is a dropzone. While files are dragged over it the border and background change (`data-drop-state` is `active`, or `reject` when the files cannot be accepted: wrong type, or the field is full). `labels.dropHere` and `labels.dropRejected` set the texts. The checks are the same as for picking, so a refused file gets the same toast.

## Examples

### Submitting, and editing what was saved

The flow every upload form follows:

1. Start an edit form from the saved files with `createMediaValueList(urls)`.
2. On submit, `uploadFormMedia(values, context, [[vue:setFieldValue|react:form.setValue]])` uploads the new files (once: a retried submit does not upload them again).
3. `extractMediaPayload(values)` gives `mediaIdsToAdd` (new files) and `mediaUrlsToRemove` (saved files the user removed), for your API.

Add a file, remove `brief.pdf`, and save. This site's pretend uploader answers with `media-<file name>`.

<Example name="file-upload/Submit" />

`rules.media()` requires at least one file (new or saved).

## Text

All texts are in `labels` (`remove`, `maxFiles`, `allowedTypes`, the validation toasts…), with `{max}`, `{count}` and `{type}` filled in. `[[vue:button-label|react:buttonLabel]]` and `placeholder` set the drop zone's text.

## API

<!--vue-->
<Props file="form/file-upload/FileUpload.vue" />
<!--/vue-->
<!--react-->
<Props item="form/file-upload" type="FileUploadProps" />
<!--/react-->
