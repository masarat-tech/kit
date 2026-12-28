---
title: Dropdown menu
---

# Dropdown menu

A menu of actions that opens from a button, with keyboard navigation, checkbox and radio items, and submenus. Built on [[vue:[reka-ui's DropdownMenu](https://reka-ui.com/docs/components/dropdown-menu)|react:[Radix UI's DropdownMenu](https://www.radix-ui.com/primitives/docs/components/dropdown-menu)]].

<Example name="dropdown-menu/Demo" />

## Installation

<Install item="ui/dropdown-menu" />

## Usage

<!--vue-->
```vue
<DropdownMenu>
  <DropdownMenuTrigger as-child>
    <Button test-id="actions">Actions</Button>
  </DropdownMenuTrigger>
  <DropdownMenuContent>
    <DropdownMenuItem icon="hugeicons--edit-02" test-id="edit" @select="edit">Edit</DropdownMenuItem>
    <DropdownMenuSeparator />
    <DropdownMenuItem icon="hugeicons--delete-02" test-id="delete" @select="confirmDelete">Delete</DropdownMenuItem>
  </DropdownMenuContent>
</DropdownMenu>
```
<!--/vue-->
<!--react-->
```tsx
<DropdownMenu>
  <DropdownMenuTrigger asChild>
    <Button testId="actions">Actions</Button>
  </DropdownMenuTrigger>
  <DropdownMenuContent>
    <DropdownMenuItem icon="hugeicons--edit-02" testId="edit" onSelect={edit}>Edit</DropdownMenuItem>
    <DropdownMenuSeparator />
    <DropdownMenuItem icon="hugeicons--delete-02" testId="delete" onSelect={confirmDelete}>Delete</DropdownMenuItem>
  </DropdownMenuContent>
</DropdownMenu>
```
<!--/react-->

`DropdownMenuItem` takes an `icon`, a `loading` spinner and a required `[[vue:test-id|react:testId]]`; act on [[vue:`@select`|react:`onSelect`]]. `DropdownMenuCheckboxItem` and `DropdownMenuRadioGroup` with `DropdownMenuRadioItem` hold a value [[vue:with `v-model`|react:(`checked` and `onCheckedChange`, `value` and `onValueChange`)]]. `DropdownMenuSub`, `DropdownMenuSubTrigger` and `DropdownMenuSubContent` nest a menu. `DropdownMenuLabel`, `DropdownMenuGroup` and `DropdownMenuShortcut` organise it.

A destructive item should open a [confirm dialog](/components/confirm-dialog), not act at once.

## API

### DropdownMenuItem

<!--vue-->
<Props file="ui/dropdown-menu/DropdownMenuItem.vue" />
<!--/vue-->
<!--react-->
<Props item="ui/dropdown-menu" type="DropdownMenuItemProps" />
<!--/react-->
