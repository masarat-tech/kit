---
title: Emoji picker
---

# Emoji picker

A field that opens a panel of emoji with search, categories, skin tones and recently used, and returns the chosen emoji.

<Example name="emoji-picker/Demo" />

## Installation

<Install item="form/emoji-picker" />

## Usage

```vue
<Field.EmojiPicker name="mood" label="Mood" clearable test-id="mood" @select="({ emoji, label }) => console.log(emoji, label)" />
```

The value is the emoji string (`''` when empty). `select` also gives the `label` and `hexcode`. The emoji data loads on first open, per `locale` (`en` by default; a locale without data falls back to English), so it does not weigh on the page bundle. Recently used emoji are kept in `localStorage` (`recent`, `recent-key`). The panel is also exported as `EmojiPickerPanel` for your own popovers.

It needs the `emojibase-data` package, which `kit add` installs.

## API

<Props file="form/emoji-picker/EmojiPicker.vue" />
