---
title: Dropdown menu
---

# Dropdown menu

A menu of actions that opens from a button, with keyboard navigation, checkbox and radio items, and submenus. Built on [reka-ui's DropdownMenu](https://reka-ui.com/docs/components/dropdown-menu).

<Example name="dropdown-menu/Demo" />

## Installation

<Install item="ui/dropdown-menu" />

## Usage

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

`DropdownMenuItem` takes an `icon`, a `loading` spinner and a required `test-id`; act on `@select`. `DropdownMenuCheckboxItem` and `DropdownMenuRadioGroup` with `DropdownMenuRadioItem` hold a value with `v-model`. `DropdownMenuSub`, `DropdownMenuSubTrigger` and `DropdownMenuSubContent` nest a menu. `DropdownMenuLabel`, `DropdownMenuGroup` and `DropdownMenuShortcut` organise it.

A destructive item should open a [confirm dialog](/components/confirm-dialog), not act at once.

## API

### DropdownMenuItem

<Props file="ui/dropdown-menu/DropdownMenuItem.vue" />
