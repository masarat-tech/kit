---
title: Radio
---

# Radio

A single radio option. Radios that share a `v-model` (or a `name` in a form) act as one choice. Use it when the options are laid out apart, each with its own text; otherwise the [radio group](/components/radio-group) is simpler.

<Example name="radio/Demo" />

## Installation

<Install item="form/radio" />

## Usage

```vue
<Field.Radio name="delivery" value="standard" label="Standard" test-id="standard" />
<Field.Radio name="delivery" value="express" label="Express" test-id="express" />
```

## API

<Props file="form/radio/Radio.vue" />
