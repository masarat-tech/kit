---
title: Validation rules
---

# Validation rules

Ready-made [yup](https://github.com/jquense/yup) rules for the fields most forms have, with clear English messages you can translate in one call.

<Example name="forms/Rules" />

Press **Check** empty, then type a short password, a different confirmation, or a price with three decimals.

## Installation

<Install item="lib/yup" />

It installs `yup` and `libphonenumber-js` (for `rules.phone`). Then, once at startup:

```ts
// src/[[vue:main.ts|react:main.tsx]]
import { setupYupLocale } from '@masarat-tech/kit-core/lib/yup';

setupYupLocale();
```

Without this call the kit's rules still have their messages, but yup's own checks (`required`, `email`, `min`) keep yup's wording ("name is a required field"), so the two styles mix in one form.

## Usage

<!--vue-->
```ts
import * as yup from 'yup';
import { toTypedSchema } from '@vee-validate/yup';
import { useForm } from 'vee-validate';
import { rules } from '@masarat-tech/kit-core/lib/yup';

const schema = yup.object({
  name: rules.text({ label: 'Name', max: 50 }),
  email: rules.email({ label: 'Email' }),
  phone: rules.phone({ label: 'Phone', required: false }),
});

const { handleSubmit } = useForm({ validationSchema: toTypedSchema(schema) });
```
<!--/vue-->
<!--react-->
```ts
import * as yup from 'yup';
import { yupResolver } from '@hookform/resolvers/yup';
import { useForm } from 'react-hook-form';
import { rules } from '@masarat-tech/kit-core/lib/yup';

const schema = yup.object({
  name: rules.text({ label: 'Name', max: 50 }),
  email: rules.email({ label: 'Email' }),
  phone: rules.phone({ label: 'Phone', required: false }),
});

const form = useForm({ resolver: yupResolver(schema) });
```
<!--/react-->

Every rule is **required by default** and takes the same options:

| Option | |
| --- | --- |
| `label` | The field name in the messages ("Email is required"). Without it the schema key is used. |
| `required` | `false` lets the field be empty; its checks then run only when it is filled. |
| `message` | Your own text for the rule's own check (format, strength, match). |

A rule is a normal yup schema, so you can chain anything yup offers: `rules.text({ max: 20 }).matches(/^[a-z-]+$/, 'Lowercase letters and dashes')`.

## The rules

| Rule | Checks | Field |
| --- | --- | --- |
| `text({ min, max })` | Trimmed text, optional length limits | `Field.Text`, `Field.Textarea` |
| `email()` | An email address | `Field.Text` |
| `url()` | An absolute http(s) URL | `Field.Text` |
| `phone()` | A valid international number (`+201001234567`) | `Field.Phone` |
| `password({ min })` | At least `min` characters (8) with upper and lower case, a digit and a symbol | `Field.Password` |
| `confirmPassword({ field })` | Equals another field (`password`) | `Field.Password` |
| `otp({ length })` | Exactly `length` digits (6) | `Field.Otp` |
| `number({ min, max, integer })` | A number in range | `Field.Number` |
| `positiveNumber()` | Zero or more | `Field.Number` |
| `percentage()` | 0 to 100 | `Field.Number` |
| `price({ decimals, max })` | Zero or more, at most `decimals` decimal places (2) | `Field.Number` |
| `date({ min, max, future, past })` | A date in range, or only future / past | `Field.DatePicker` |
| `accepted()` | A ticked checkbox (terms, consent) | `Field.Checkbox` |
| `oneOf(values)` | One of the given values | `Field.Select`, `Field.RadioGroup` |
| `list({ min, max })` | An array; required means at least one item | `Field.CheckboxGroup`, `Field.TagsInput`, multi-select |
| `slider({ min, max, step, required })` | One number in range, on the step | `Field.Slider` |
| `range({ min, max, step, minGap })` | Two numbers in range, `from` not above `to`, at least `minGap` apart | `Field.Slider` with `range` |
| `color()` | A hex colour (`#1A2B3C`) | `Field.Color` |
| `media()` | An upload field holds a file (new or already uploaded) | `Field.ImageUpload`, `Field.FileUpload` |

## Translating messages

`setupYupLocale` takes your translate function. With [[vue:vue-i18n|react:i18next]]:

<!--vue-->
```ts
import { setupYupLocale } from '@masarat-tech/kit-core/lib/yup';
import { i18n } from '@/plugins/i18n';

setupYupLocale(i18n.global.t);
```
<!--/vue-->
<!--react-->
```ts
import i18n from 'i18next';
import { setupYupLocale } from '@masarat-tech/kit-core/lib/yup';

setupYupLocale(i18n.t);
```
<!--/react-->

Messages are looked up under `yup.*` keys when validation runs, so switching the language applies at once. Copy the English texts to start your translation files:

```ts
import { defaultYupMessages } from '@masarat-tech/kit-core/lib/yup';
// { mixed: { required: '{path} is required', … }, string: { … }, methods: { phone: …, password: … } }
```

Save them as `locales/en/yup.json` (under a `yup` key in your messages) and translate them per language. `{path}` is the field's `label`, so translate labels too: `rules.email({ label: t('fields.email') })`.

Without an i18n library, change the English wording by passing your own messages:

```ts
import { createYupTranslator, defaultYupMessages, setupYupLocale } from '@masarat-tech/kit-core/lib/yup';

setupYupLocale(
  createYupTranslator({
    ...defaultYupMessages,
    mixed: { ...defaultYupMessages.mixed, required: 'Please fill in {path}' },
  })
);
```

## Adding your own rule

Rules live in `src/lib/yup/rules.ts`. Add one next to the others so it gets the same `label` and `required` handling:

```ts
// src/lib/yup/rules.ts
export const rules = {
  // …
  /** A URL-friendly name: lowercase letters, digits and dashes. */
  slug(options: RuleOptions = {}) {
    const schema = yup.string().matches(/^[a-z0-9-]+$/, { message: ownMessage('slug', options) });
    return finish(schema, options);
  },
};
```

and its message in `src/lib/yup/messages.ts`, under `methods`:

```ts
methods: {
  // …
  slug: '{path} can only have lowercase letters, digits and dashes',
},
```

Your edits make these files yours: `kit update` keeps them and tells you when the kit changed them, and `kit diff lib/yup` shows what changed, to merge by hand.

::: tip The core package
The rules also ship in `@masarat-tech/kit-core`. With it installed, `kit add` writes no `src/lib/yup/` and the fields import the rules from the package, so `pnpm update` updates them. Use the copy when you want to edit the rules, the package when you don't.
:::
