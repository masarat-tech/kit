---
title: Tags
---

# Tags

A field that holds a list of free-text values: tags, keywords, email addresses.

<Example name="tags-input/Demo" />

## Installation

<Install item="form/tags-input" />

## Usage

<!--vue-->
```vue
<Field.TagsInput name="tags" label="Tags" placeholder="Type and press Enter" test-id="tags" />
```
<!--/vue-->
<!--react-->
```tsx
<Field.TagsInput name="tags" label="Tags" placeholder="Type and press Enter" testId="tags" />
```
<!--/react-->

Enter adds a tag, and Backspace in the empty input removes the last one. The value is a `string[]`; an untouched field submits `[]`.

## Examples

### Validating each tag

`rules.list({ min, max })` limits the count; chain yup's `.of()` to check every tag.

<Example name="tags-input/InForm" />

`[[vue:tag-class|react:tagClass]]` adds classes to every tag chip.

## API

<!--vue-->
<Props file="form/tags-input/TagsInput.vue" />
<!--/vue-->
<!--react-->
<Props item="form/tags-input" type="TagsInputProps" />
<!--/react-->
