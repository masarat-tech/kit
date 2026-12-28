---
title: Emoji picker
---

# Emoji picker

A field that opens a panel of emoji with search, categories, skin tones and recently used, and returns the chosen emoji.

<Example name="emoji-picker/Demo" />

## Installation

<Install item="form/emoji-picker" />

## Usage

<!--vue-->
```vue
<Field.EmojiPicker name="mood" label="Mood" clearable test-id="mood" @select="({ emoji, label }) => console.log(emoji, label)" />
```
<!--/vue-->
<!--react-->
```tsx
<Field.EmojiPicker name="mood" label="Mood" clearable testId="mood" onSelect={({ emoji, label }) => console.log(emoji, label)} />
```
<!--/react-->

The value is the emoji string (`''` when empty). [[vue:`select`|react:`onSelect`]] also gives the `label` and `hexcode`. The emoji data loads on first open, per `locale` (`en` by default; a locale without data falls back to English), so it does not weigh on the page bundle. Recently used emoji are kept in `localStorage` (`recent`, `[[vue:recent-key|react:recentKey]]`). The panel is also exported as `EmojiPickerPanel` for your own popovers.

It needs the `emojibase-data` package, which `kit add` installs.

## API

<!--vue-->
<Props file="form/emoji-picker/EmojiPicker.vue" />
<!--/vue-->
<!--react-->
<Props item="form/emoji-picker" type="EmojiPickerProps" />
<!--/react-->
