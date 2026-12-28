---
title: Confirm switch
---

# Confirm switch

A switch that asks first. It changes only after the user confirms and your action succeeds.

<Example name="confirm-switch/Demo" />

## Installation

<Install item="confirm-switch" />

## Usage

<!--vue-->
```vue
<ConfirmSwitch v-model="active" label="Account active" test-id="active" :confirm-action="save" />
```
<!--/vue-->
<!--react-->
```tsx
<ConfirmSwitch value={active} onValueChange={setActive} label="Account active" testId="active" confirmAction={save} />
```
<!--/react-->

Clicking opens a [confirm dialog](/components/confirm-dialog) for the next value; `[[vue:confirm-on|react:confirmOn]]` and `[[vue:confirm-off|react:confirmOff]]` give each direction its own text. While `[[vue:confirm-action|react:confirmAction]](next)` runs the dialog shows its loading state. If it rejects, or the user cancels, the switch keeps its value. [[vue:Events: `confirm`, `cancel`, `error`.|react:Callbacks: `onConfirm`, `onCancel`, `onError`.]]

## API

<!--vue-->
<Props file="confirm-switch/ConfirmSwitch.vue" />
<!--/vue-->
<!--react-->
<Props item="confirm-switch" />
<!--/react-->
