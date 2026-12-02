---
title: Checkbox
---

# Checkbox

One checkbox with its label and hint. For a list of choices, use the [checkbox group](/components/checkbox-group).

<Example name="checkbox/Demo" />

## Installation

<Install item="form/checkbox" />

## Usage

```vue
<Field.Checkbox name="newsletter" label="Send me the newsletter" test-id="newsletter" />
```

The value is `true` or `false`; an untouched checkbox submits `false`, not `undefined`.

## Examples

### Sizes and shape

`size` is `small`, `default` or `large`; `shape` is `square` or `circle`.

<Example name="checkbox/Sizes" />

### Must be ticked

`rules.accepted()` fails until the box is ticked: for terms and consent.

<Example name="checkbox/Terms" />

## API

<Props file="form/checkbox/Checkbox.vue" />
