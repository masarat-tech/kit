---
title: Switch
---

# Switch

An on/off toggle with its label and hint, for settings that apply at once.

<Example name="switch/Demo" />

## Installation

<Install item="form/switch" />

## Usage

```vue
<Field.Switch name="twoFactor" label="Two-factor authentication" test-id="two-factor" />
```

The value is `true` or `false`; an untouched switch submits `false`. `size` is `small`, `default` or `large`.

Use a switch for something that takes effect immediately, and a [checkbox](/components/checkbox) for a choice that is submitted with a form.

## API

<Props file="form/switch/Switch.vue" />
