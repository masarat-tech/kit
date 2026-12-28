---
title: Dialog
---

# Dialog

The dialog primitive: an overlay with a header, a body and a footer, focus kept inside, Esc to close. For a yes/no question use the [confirm dialog](/components/confirm-dialog), for a form the [form dialog](/components/form-dialog); both are built on this.

<Example name="dialog/Demo" />

## Installation

<Install item="ui/dialog" />

## Usage

<!--vue-->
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
<!--/vue-->
<!--react-->
```tsx
<Dialog
  open={open}
  onOpenChange={setOpen}
  title="Share this report"
  description="Anyone with the link can view it."
  trigger={<Button testId="share">Share</Button>}
  footer={<DialogClose asChild><Button testId="done">Done</Button></DialogClose>}
>
  …body…
</Dialog>
```
<!--/react-->

- [[vue:`#trigger` opens it; or control it with `v-model:open`.|react:`trigger` opens it; or control it with `open` and `onOpenChange`.]]
- `title` and `description` fill the header and name the dialog for screen readers. [[vue:`#header`|react:`header`]] replaces the header; `[[vue:hide-header|react:hideHeader]]` removes it.
- `DialogClose` closes it from any button inside.
- `dismissable` and `[[vue:close-on-escape|react:closeOnEscape]]` (both `true`) decide whether a click outside and Esc close it.
- `[[vue:content-class|react:contentClass]]` and `[[vue:body-class|react:bodyClass]]` size and space it (`[[vue:content-class|react:contentClass]]="sm:max-w-2xl"`).

The other parts (`DialogContent`, `DialogHeader`, `DialogTitle`, `DialogFooter`…) are exported too, for a layout the wrapper does not cover.

## API

<!--vue-->
<Props file="ui/dialog/Dialog.vue" />
<!--/vue-->
<!--react-->
<Props item="ui/dialog" type="DialogProps" />
<!--/react-->
