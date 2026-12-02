---
title: Tooltip
---

# Tooltip

A short label that appears on hover and keyboard focus. Use it to name icon buttons, never for information the user needs to act.

<Example name="tooltip/Demo" />

## Installation

<Install item="tooltip" />

## Usage

```vue
<Tooltip>
  <template #trigger>
    <Button size="icon" icon="hugeicons--settings-02" aria-label="Settings" test-id="settings" />
  </template>
  Settings
</Tooltip>
```

The `#trigger` slot is the element it describes; the default slot is the text. An icon-only button still needs its own `aria-label`: the tooltip does not name it for screen readers.

For placement, delay or arrow options, use the [ui/tooltip](/components/field-primitives#tooltip) parts directly (`TooltipProvider`, `Tooltip`, `TooltipTrigger`, `TooltipContent` with `side` and `side-offset`).
