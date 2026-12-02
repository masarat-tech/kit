---
title: Password
---

# Password

A password field with a button that shows or hides what was typed.

<Example name="input-password/Demo" />

## Installation

<Install item="form/input-password" />

## Usage

```vue
<Field.Password name="password" label="Password" autocomplete="current-password" test-id="password" />
```

Set `autocomplete`: `current-password` on a sign-in form, `new-password` when choosing one, so password managers do the right thing.

## Examples

### New password with confirmation

`rules.password` checks length and strength; `rules.confirmPassword` checks that a second field matches (`field: 'password'` by default).

<Example name="input-password/Confirm" />

### Translated toggle

`show-label` and `hide-label` are the toggle's accessible names (screen readers read them; they are not shown). English by default.

<Example name="input-password/Labels" />

## Customizing

`src/components/form/input-password/BaseInputPassword.vue` holds the input and the toggle (the eye icons are `hugeicons--view` and `hugeicons--view-off-slash`). `InputPassword.vue` connects it to the form. See [Forms](/forms/overview#changing-every-field-at-once).

## API

<Props file="form/input-password/InputPassword.vue" />

Plus the props every field takes: see [Forms](/forms/overview#what-every-field-takes).
