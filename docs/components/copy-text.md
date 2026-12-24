---
title: Copy text
---

# Copy text

A piece of text with a copy button, for ids, codes and keys. The tick appears only when the copy really worked.

<Example name="copy-text/Demo" />

## Installation

<Install item="CopyText" />

## Usage

```vue
<CopyText :text="invoice.number" />
```

To copy from your own button, use `copyToClipboard(text)` from [`@masarat-tech/kit-core/utils/clipboard`](/utils/helpers#clipboard): it answers `true` or `false` instead of throwing.

## API

<Props file="CopyText.vue" />
