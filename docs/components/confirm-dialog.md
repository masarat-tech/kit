---
title: Confirm dialog
---

# Confirm dialog

A yes/no dialog for actions that need a second thought: delete, archive, sign out everywhere. Name the thing affected in the title.

<Example name="confirm-dialog/Demo" />

## Installation

<Install item="confirm-dialog" />

## Usage

Put the button that opens it in [[vue:the `#trigger` slot, and act on `@confirm`|react:`trigger`, and act on `onConfirm`]]:

<!--vue-->
```vue
<ConfirmDialog title="Archive this project?" confirm-label="Archive" test-id="archive-project" @confirm="archive">
  <template #trigger>
    <Button kind="outline" test-id="archive">Archive project</Button>
  </template>
</ConfirmDialog>
```
<!--/vue-->
<!--react-->
```tsx
<ConfirmDialog
  title="Archive this project?"
  confirmLabel="Archive"
  testId="archive-project"
  onConfirm={archive}
  trigger={<Button kind="outline" testId="archive">Archive project</Button>}
/>
```
<!--/react-->

It closes itself on confirm. Cancel, Esc and a click outside close it too and [[vue:emit `cancel`|react:call `onCancel`]].

## Examples

### Waiting for the request

For an action that takes a moment, set [[vue:`:auto-close="false"`|react:`autoClose={false}`]], show `loading` while it runs, and close it yourself when it is done. Open it from code with [[vue:`v-model:open`|react:`open` and `onOpenChange`]] (`useDialog` gives you `isOpen`, `openDialog` and `closeDialog`).

<Example name="confirm-dialog/Async" />

`[[vue:confirm-variant|react:confirmVariant]]="danger"` colours the confirm button for destructive actions; `icon` and `[[vue:icon-class|react:iconClass]]` set the icon above the title.

## Your own content

[[vue:The default slot|react:`children`]] replace[[vue:s|react:]] the icon, title and description; [[vue:`#footer`|react:`footer`]] replaces the buttons; [[vue:`#header`|react:`header`]] adds a header bar (hidden unless you pass it or set [[vue:`:hide-header="false"`|react:`hideHeader={false}`]]).

## API

<!--vue-->
<Props file="confirm-dialog/ConfirmDialog.vue" />
<!--/vue-->
<!--react-->
<Props item="confirm-dialog" />
<!--/react-->
