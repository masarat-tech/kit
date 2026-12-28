---
title: Textarea
---

# Textarea

A multi-line text field. A second variant, `Field.TextareaWithMedia`, adds file attachments for comment and message boxes.

<Example name="textarea/Demo" />

## Installation

<Install item="form/textarea" />

Both variants come with this item, so it also brings the file-upload helpers it attaches files with. To upload the attachments on submit, add `[[vue:composables|react:hooks]]/useFormMedia` too (it brings `lib/upload`).

## Usage

<!--vue-->
```vue
<Field.Textarea name="bio" label="Bio" rows="4" test-id="bio" />
```
<!--/vue-->
<!--react-->
```tsx
<Field.Textarea name="bio" label="Bio" rows={4} testId="bio" />
```
<!--/react-->

Attributes such as `rows`, `maxlength` and `placeholder` go to the `<textarea>`.

## Examples

### In a form

<Example name="textarea/InForm" />

### With attachments

`Field.TextareaWithMedia` binds two form fields: the text (`[[vue:text-area-name|react:textAreaName]]`) and a list of files (`[[vue:media-name|react:mediaName]]`, a `MediaValue[]`). The paperclip adds up to 5 files of 10 MB; the button submits the form. Files upload when the form is submitted, through your [uploader](/lib/upload); this site's pretend uploader answers after a moment.

<Example name="textarea/WithMedia" />

`[[vue:hide-attachment-button|react:hideAttachmentButton]]` and `[[vue:hide-save-button|react:hideSaveButton]]` remove either button; `bordered` (default `true`) draws the frame. File texts (`Attach`, `Remove`…) are in `labels`.

## API

### Textarea

<!--vue-->
<Props file="form/textarea/Textarea.vue" />
<!--/vue-->
<!--react-->
<Props item="form/textarea" type="TextareaProps" />
<!--/react-->

### TextareaWithMedia

<!--vue-->
<Props file="form/textarea/TextAreaWithMedia.vue" />
<!--/vue-->
<!--react-->
<Props item="form/textarea" type="TextAreaWithMediaProps" />
<!--/react-->
