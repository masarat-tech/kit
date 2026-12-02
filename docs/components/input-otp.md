---
title: One-time code
---

# One-time code

A verification code field with one box per character. Pasting a whole code fills every box.

<Example name="input-otp/Demo" />

## Installation

<Install item="form/input-otp" />

It installs `vue-input-otp`.

## Usage

```vue
<Field.Otp name="code" label="Verification code" :length="6" integer-only test-id="code" />
```

`length` sets the number of boxes (6). `integer-only` accepts digits only and opens the number keyboard on phones. The value is a string, so leading zeros stay.

## Examples

### In a form

`rules.otp({ length })` checks that the code has exactly `length` digits.

<Example name="input-otp/InForm" />

## Customizing

`BaseInputOtp.vue` is built from the `ui/input-otp` parts (`InputOTP`, `InputOTPGroup`, `InputOTPSlot`, `InputOTPSeparator`). To split the boxes into groups (`123-456`), add an `InputOTPSeparator` between two `InputOTPGroup`s there.

## API

<Props file="form/input-otp/InputOtp.vue" />
