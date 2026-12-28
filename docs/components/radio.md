---
title: Radio
---

# Radio

A single radio option. Radios that share a [[vue:`v-model`|react:`value`]] (or a `name` in a form) act as one choice. Use it when the options are laid out apart, each with its own text; otherwise the [radio group](/components/radio-group) is simpler.

<Example name="radio/Demo" />

## Installation

<Install item="form/radio" />

## Usage

<!--vue-->
```vue
<Field.Radio name="delivery" value="standard" label="Standard" test-id="standard" />
<Field.Radio name="delivery" value="express" label="Express" test-id="express" />
```
<!--/vue-->
<!--react-->
```tsx
<Field.Radio name="delivery" optionValue="standard" label="Standard" testId="standard" />
<Field.Radio name="delivery" optionValue="express" label="Express" testId="express" />
```

On a radio, `value` is the group's value (like every field's); `optionValue` is the value this radio stands for.
<!--/react-->

## API

<!--vue-->
<Props file="form/radio/Radio.vue" />
<!--/vue-->
<!--react-->
<Props item="form/radio" />
<!--/react-->
