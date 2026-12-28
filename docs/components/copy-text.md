---
title: Copy text
---

# Copy text

A piece of text with a copy button, for ids, codes and keys. The tick appears only when the copy really worked.

<Example name="copy-text/Demo" />

## Installation

<Install item="CopyText" />

## Usage

<!--vue-->
```vue
<CopyText :text="invoice.number" />
```
<!--/vue-->
<!--react-->
```tsx
<CopyText text={invoice.number} />
```
<!--/react-->

To copy from your own button, use `copyToClipboard(text)` from [`@masarat-tech/kit-core/utils/clipboard`](/utils/helpers#clipboard): it answers `true` or `false` instead of throwing.

## API

<!--vue-->
<Props file="CopyText.vue" />
<!--/vue-->
<!--react-->
<Props item="CopyText" />
<!--/react-->
