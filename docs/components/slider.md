---
title: Slider
---

# Slider

A slider for one value or a range, with marks, a value label and the same label, hint and error shell as the other fields.

<Example name="slider/Demo" />

## Installation

<Install item="form/slider" />

## Usage

```vue
<Field.Slider name="volume" label="Volume" :min="0" :max="100" :step="5" show-value test-id="volume" />
<Field.Slider name="price" range label="Price" :min="0" :max="1000" marks test-id="price" />
```

The value is a number, or an array of two numbers with `range`. `min-steps-between-thumbs`, `orientation="vertical"`, `inverted`, `dir`, `readonly`, `disabled` and `format-value` are supported; the arrow keys, Home, End and Page keys move the thumbs.

Validate with `rules.slider({ min, max, step, required })` for one value and `rules.range({ min, max, minGap })` for two, from `@/lib/yup`. See [Validation rules](/forms/validation).

## API

<Props file="form/slider/Slider.vue" />
