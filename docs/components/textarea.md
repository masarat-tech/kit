---
title: Textarea
---

# Textarea

A multi-line text field. A second variant, `Field.TextareaWithMedia`, adds file attachments for comment and message boxes.

<Example name="textarea/Demo" />

## Installation

<Install item="form/textarea" />

Both variants come with this item, so it also brings the file-upload helpers it attaches files with. To upload the attachments on submit, add `composables/useFormMedia` too (it brings `lib/upload`).

## Usage

```vue
<Field.Textarea name="bio" label="Bio" rows="4" test-id="bio" />
```

Attributes such as `rows`, `maxlength` and `placeholder` go to the `<textarea>`.

## Examples

### In a form

<Example name="textarea/InForm" />

### With attachments

`Field.TextareaWithMedia` binds two form fields: the text (`text-area-name`) and a list of files (`media-name`, a `MediaValue[]`). The paperclip adds up to 5 files of 10 MB; the button submits the form. Files upload when the form is submitted, through your [uploader](/lib/upload); this site's pretend uploader answers after a moment.

<Example name="textarea/WithMedia" />

`hide-attachment-button` and `hide-save-button` remove either button; `bordered` (default `true`) draws the frame. File texts (`Attach`, `Remove`…) are in `labels`.

## API

### Textarea

<Props file="form/textarea/Textarea.vue" />

### TextareaWithMedia

<Props file="form/textarea/TextAreaWithMedia.vue" />
