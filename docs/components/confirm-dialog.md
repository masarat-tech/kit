---
title: Confirm dialog
---

# Confirm dialog

A yes/no dialog for actions that need a second thought: delete, archive, sign out everywhere. Name the thing affected in the title.

<Example name="confirm-dialog/Demo" />

## Installation

<Install item="confirm-dialog" />

## Usage

Put the button that opens it in the `#trigger` slot, and act on `@confirm`:

```vue
<ConfirmDialog title="Archive this project?" confirm-label="Archive" test-id="archive-project" @confirm="archive">
  <template #trigger>
    <Button kind="outline" test-id="archive">Archive project</Button>
  </template>
</ConfirmDialog>
```

It closes itself on confirm. Cancel, Esc and a click outside close it too and emit `cancel`.

## Examples

### Waiting for the request

For an action that takes a moment, set `:auto-close="false"`, show `loading` while it runs, and close it yourself when it is done. Open it from code with `v-model:open` (`useDialog` gives you `isOpen`, `openDialog` and `closeDialog`).

<Example name="confirm-dialog/Async" />

`confirm-variant="danger"` colours the confirm button for destructive actions; `icon` and `icon-class` set the icon above the title.

## Your own content

The default slot replaces the icon, title and description; `#footer` replaces the buttons; `#header` adds a header bar (hidden unless you pass it or set `:hide-header="false"`).

## API

<Props file="confirm-dialog/ConfirmDialog.vue" />
