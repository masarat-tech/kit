---
title: Colour
---

# Colour

A colour field: a hex input with a swatch, a picker popover with presets, and a copy button.

<Example name="input-color/Demo" />

## Installation

<Install item="form/input-color" />

## Usage

<!--vue-->
```vue
<Field.Color name="brand" label="Brand colour" test-id="brand" />
```
<!--/vue-->
<!--react-->
```tsx
<Field.Color name="brand" label="Brand colour" testId="brand" />
```
<!--/react-->

The value is a hex string (`#0ea5e9`). The field starts at `[[vue:default-value|react:defaultValue]]` (`#3b82f6`), so an untouched field submits that colour.

## Examples

### Variants

- `default`: the hex input with a swatch that opens the picker.
- `swatch`: only the swatch, for tight spaces. `shape="circle"` rounds it.
- `wheel`: the picker shown inline.

`presets` is the palette in the popover. `[[vue:show-presets|react:showPresets]]`, `[[vue:show-custom-picker|react:showCustomPicker]]`, `[[vue:show-copy|react:showCopy]]` and `[[vue:show-eye-dropper|react:showEyeDropper]]` turn the parts on and off (the eye dropper only where the browser supports it).

<Example name="input-color/Variants" />

Validate with `rules.color()`.

## API

<!--vue-->
<Props file="form/input-color/InputColor.vue" />
<!--/vue-->
<!--react-->
<Props item="form/input-color" type="InputColorProps" />
<!--/react-->
