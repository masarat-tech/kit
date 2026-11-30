---
title: Popover
---

# Popover

A floating panel anchored to a button, for filters, quick settings and pickers. Click outside or Esc closes it.

<Example name="popover/Demo" />

## Installation

<Install item="ui/popover" />

## Usage

```vue
<Popover>
  <template #trigger>
    <Button test-id="filters">Filters</Button>
  </template>
  …content…
</Popover>
```

`align` (`start`) lines it up with the trigger; `show-arrow` (`true`) draws the arrow; `v-model:open` controls it. For other placements, use the parts: `PopoverRoot`, `PopoverTrigger`, `PopoverAnchor` and `PopoverContent` (with `side` and `side-offset`).

## API

<Props file="ui/popover/Popover.vue" />
