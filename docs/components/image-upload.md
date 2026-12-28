---
title: Image upload
---

# Image upload

A field for one image, with a preview, optional cropping, and size presets for avatars and logos. Like the [file upload](/components/file-upload), the image is uploaded when the form is submitted.

<Example name="image-upload/Demo" />

## Installation

<Install item="form/image-upload" />

It installs `[[vue:vue-advanced-cropper|react:react-advanced-cropper]]` for cropping. To upload on submit, add [`useFormMedia`](/composables/use-form-media) and plug in your storage with `configureUpload` ([Uploads](/lib/upload)).

## Usage

<!--vue-->
```vue
<Field.ImageUpload name="photo" label="Photo" test-id="photo" />
```
<!--/vue-->
<!--react-->
```tsx
<Field.ImageUpload name="photo" label="Photo" testId="photo" />
```
<!--/react-->

The value is one `MediaValue`, or `null`. `[[vue:allowed-types|react:allowedTypes]]` defaults to the usual image types; `[[vue:max-size-mb|react:maxSizeMb]]` limits the size.

## Drag and drop

Every preset (block, horizontal, avatar, small logo) accepts a dropped image, with a dashed overlay while dragging (`data-drop-state` is `active` or `reject`). A dropped image goes through the same checks and the cropper as a picked one. One image is taken per drop; `labels.dropHere` and `labels.dropRejected` set the texts.

## Examples

### Presets and cropping

`[[vue:size-preset|react:sizePreset]]` sets the shape: `default` (a wide drop zone), `avatar` (round), `logo` and `smallLogo` (square). `crop` opens a cropper after picking; `[[vue:crop-aspect-ratio|react:cropAspectRatio]]` fixes its shape (`1` for square, `16 / 9`).

<Example name="image-upload/Presets" />

### Editing a profile

`createMediaValue(url)` starts the field from the saved image. On submit, `uploadFormMedia` uploads a new image; `serializeMediaValues(values)` turns every media field into one id or URL, for APIs that take `photo: "<id>"`. Change the photo and save.

<Example name="image-upload/Submit" />

For APIs that take lists of added and removed media instead, use `extractMediaPayload` as on [File upload](/components/file-upload#submitting-and-editing-what-was-saved).

## API

<!--vue-->
<Props file="form/image-upload/ImageUpload.vue" />
<!--/vue-->
<!--react-->
<Props item="form/image-upload" type="ImageUploadProps" />
<!--/react-->
