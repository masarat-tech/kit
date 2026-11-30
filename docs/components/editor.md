---
title: Rich text editor
---

# Rich text editor

A rich text field built on [Tiptap](https://tiptap.dev): headings, bold, italic, lists, quotes, code, links, undo and redo. Its value is HTML.

<Example name="editor/Demo" />

## Installation

<Install item="form/editor" />

It installs Tiptap (`@tiptap/vue-3`, `@tiptap/starter-kit` and the link, underline and placeholder extensions). `Field.Editor` loads on first use and shows a skeleton meanwhile, so pages without an editor do not download Tiptap.

## Usage

```vue
<Field.Editor name="description" label="Description" min-height="200px" test-id="description" />
```

The value is an HTML string, or `''` when the editor is empty. `min-height` and `max-height` size the writing area (it scrolls past `max-height`). `readonly` and `disabled` make the content not editable.

::: warning Showing the HTML elsewhere
The value is user-written HTML. Before rendering it on another page with `v-html`, sanitize it (for example with [DOMPurify](https://github.com/cure53/DOMPurify)) to prevent script injection. The kit does not ship a sanitizer.
:::

## Customizing

- `EditorToolbar.vue` and `toolbarItems.ts` list the buttons: remove one or add one there (each item is a Tiptap command and an icon).
- `BaseEditor.vue` sets up the Tiptap extensions: add one (tables, images, mentions) there.
- `editor.css` styles the content (headings, lists, quotes) inside the editor.
- Button tooltips come from `toolbar-labels` (`bold`, `italic`, `link`…), English by default.

## API

<Props file="form/editor/Editor.vue" />
