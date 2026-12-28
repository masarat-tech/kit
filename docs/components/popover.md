---
title: Popover
---

# Popover

A floating panel anchored to a button, for filters, quick settings and pickers. Click outside or Esc closes it.

<Example name="popover/Demo" />

## Installation

<Install item="ui/popover" />

## Usage

<!--vue-->
```vue
<Popover>
  <template #trigger>
    <Button test-id="filters">Filters</Button>
  </template>
  …content…
</Popover>
```
<!--/vue-->
<!--react-->
```tsx
<Popover trigger={<Button testId="filters">Filters</Button>}>
  …content…
</Popover>
```
<!--/react-->

`align` (`start`) lines it up with the trigger; `[[vue:show-arrow|react:showArrow]]` (`true`) draws the arrow; [[vue:`v-model:open`|react:`open` and `onOpenChange`]] controls it. For other placements, use the parts: `PopoverRoot`, `PopoverTrigger`, `PopoverAnchor` and `PopoverContent` (with `side` and `[[vue:side-offset|react:sideOffset]]`).

## API

<!--vue-->
<Props file="ui/popover/Popover.vue" />
<!--/vue-->
<!--react-->
<Props item="ui/popover" type="PopoverProps" />
<!--/react-->
