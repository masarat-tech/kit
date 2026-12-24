---
title: Confirm switch
---

# Confirm switch

A switch that asks first. It changes only after the user confirms and your action succeeds.

<Example name="confirm-switch/Demo" />

## Installation

<Install item="confirm-switch" />

## Usage

```vue
<ConfirmSwitch v-model="active" label="Account active" test-id="active" :confirm-action="save" />
```

Clicking opens a [confirm dialog](/components/confirm-dialog) for the next value; `confirm-on` and `confirm-off` give each direction its own text. While `confirm-action(next)` runs the dialog shows its loading state. If it rejects, or the user cancels, the switch keeps its value. Events: `confirm`, `cancel`, `error`.

## API

<Props file="confirm-switch/ConfirmSwitch.vue" />
