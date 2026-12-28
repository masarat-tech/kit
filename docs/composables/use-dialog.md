---
title: useDialog
---

# useDialog

Open and close state for a dialog, for when code opens it (after a request, from a table row) instead of a trigger button.

## Installation

<Install item="[[vue:composables|react:hooks]]/useDialog" />

## Usage

<!--vue-->
```vue
<script setup lang="ts">
  import { useDialog } from '@/composables';

  const { isOpen, openDialog, closeDialog, toggleDialog } = useDialog();
</script>

<template>
  <Button test-id="delete" @click="openDialog">Delete</Button>
  <ConfirmDialog v-model:open="isOpen" … />
</template>
```
<!--/vue-->
<!--react-->
```tsx
import { useDialog } from '@/hooks';

function Row() {
  const { isOpen, setIsOpen, openDialog, closeDialog, toggleDialog } = useDialog();

  return (
    <>
      <Button testId="delete" onClick={openDialog}>Delete</Button>
      <ConfirmDialog open={isOpen} onOpenChange={setIsOpen} … />
    </>
  );
}
```
<!--/react-->

`useDialog(true)` starts it open. See it at work in the [confirm dialog](/components/confirm-dialog#waiting-for-the-request) and [form dialog](/components/form-dialog) examples.
