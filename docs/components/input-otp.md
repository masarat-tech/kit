---
title: One-time code
---

# One-time code

A verification code field with one box per character. Pasting a whole code fills every box.

<Example name="input-otp/Demo" />

## Installation

<Install item="form/input-otp" />

It installs `[[vue:vue-input-otp|react:input-otp]]`.

## Usage

<!--vue-->
```vue
<Field.Otp name="code" label="Verification code" :length="6" integer-only test-id="code" />
```
<!--/vue-->
<!--react-->
```tsx
<Field.Otp name="code" label="Verification code" length={6} integerOnly testId="code" />
```
<!--/react-->

`length` sets the number of boxes (6). `[[vue:integer-only|react:integerOnly]]` accepts digits only and opens the number keyboard on phones. The value is a string, so leading zeros stay.

## Examples

### In a form

`rules.otp({ length })` checks that the code has exactly `length` digits.

<Example name="input-otp/InForm" />

## Customizing

`[[vue:BaseInputOtp.vue|react:BaseInputOtp.tsx]]` is built from the `ui/input-otp` parts (`InputOTP`, `InputOTPGroup`, `InputOTPSlot`, `InputOTPSeparator`). To split the boxes into groups (`123-456`), add an `InputOTPSeparator` between two `InputOTPGroup`s there.

## API

<!--vue-->
<Props file="form/input-otp/InputOtp.vue" />
<!--/vue-->
<!--react-->
<Props item="form/input-otp" type="InputOtpProps" />
<!--/react-->
