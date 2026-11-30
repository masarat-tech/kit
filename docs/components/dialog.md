---
title: Dialog
---

# Dialog

The dialog primitive: an overlay with a header, a body and a footer, focus kept inside, Esc to close. For a yes/no question use the [confirm dialog](/components/confirm-dialog), for a form the [form dialog](/components/form-dialog); both are built on this.

<Example name="dialog/Demo" />

## Installation

<Install item="ui/dialog" />

## Usage

```vue
<Dialog v-model:open="open" title="Share this report" description="Anyone with the link can view it.">
  <template #trigger>
    <Button test-id="share">Share</Button>
  </template>
  …body…
  <template #footer>
    <DialogClose as-child><Button test-id="done">Done</Button></DialogClose>
  </template>
</Dialog>
```

- `#trigger` opens it; or control it with `v-model:open`.
- `title` and `description` fill the header and name the dialog for screen readers. `#header` replaces the header; `hide-header` removes it.
- `DialogClose` closes it from any button inside.
- `dismissable` and `close-on-escape` (both `true`) decide whether a click outside and Esc close it.
- `content-class` and `body-class` size and space it (`content-class="sm:max-w-2xl"`).

The other parts (`DialogContent`, `DialogHeader`, `DialogTitle`, `DialogFooter`…) are exported too, for a layout the wrapper does not cover.

## API

<Props file="ui/dialog/Dialog.vue" />
