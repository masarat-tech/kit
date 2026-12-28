---
title: Button
---

# Button

A button with a colour (`variant`), a shape (`kind`), sizes, an icon and a loading state.

<Example name="button/Demo" />

## Installation

<Install item="ui/button" />

It also brings `icon` and `utils/index` (the `cn()` helper), which it uses.

## Usage

<!--vue-->
```vue
<script setup lang="ts">
  import { Button } from '@/components';
</script>

<template>
  <Button test-id="save">Save</Button>
</template>
```

`test-id` is required on every button: it becomes `data-test-id`, so tests find the button without depending on its text.
<!--/vue-->
<!--react-->
```tsx
import { Button } from '@/components';

export function SaveButton() {
  return <Button testId="save">Save</Button>;
}
```

`testId` is required on every button: it becomes `data-test-id`, so tests find the button without depending on its text.
<!--/react-->

## Examples

### Variants

`variant` is the colour: `default`, `danger`, `success` or `warning`.

<Example name="button/Variants" />

### Kinds

`kind` is the shape: `fill` (default), `outline`, `ghost` or `link`. It combines with every `variant`, so `variant="danger" kind="ghost"` is a red ghost button.

<Example name="button/Kinds" />

### Sizes

`icon`, `icon-sm` and `icon-lg` make a square button for an icon alone. Give it an `aria-label`.

<Example name="button/Sizes" />

### With an icon

`icon` takes an icon name from the [Hugeicons](https://hugeicons.com) set: `hugeicons--<name>`. `icon-position="right"` puts it after the text.

<Example name="button/WithIcon" />

### Loading

`loading` shows a spinner and disables the button, so it cannot be clicked twice.

<Example name="button/Loading" />

### As a link

<!--vue-->
`as="a"` renders a link that looks like a button. `as-child` passes the styles to your own element, such as a `RouterLink`.
<!--/vue-->
<!--react-->
`asChild` passes the button's styles to your own element, such as an `<a>` or a router `Link`, instead of rendering a `<button>`.
<!--/react-->

<Example name="button/AsLink" />

## Customizing

The button is your code now: `src/components/ui/button/`. Its looks live in one place, `buttonVariants` in `[[vue:index.ts|react:variants.ts]]`, built with [class-variance-authority](https://cva.style).

### Add a variant

Add a key to `variant`. The type of the `variant` prop follows, so `<Button variant="info">` type-checks right away:

```ts{8}
// src/components/ui/button/[[vue:index.ts|react:variants.ts]]
export const buttonVariants = cva('inline-flex items-center …', {
  variants: {
    variant: {
      default: 'bg-bg-primary-default text-text-base hover:bg-bg-primary-default/90',
      danger: 'bg-bg-danger-default text-text-base hover:bg-bg-danger-default/90',
      // …
      info: 'bg-bg-info-default text-text-base hover:bg-bg-info-default/90',
    },
```

Use colour tokens (`bg-bg-*`, `text-text-*`), never raw colours, so the variant works in light and dark mode. See [Theming and variants](/docs/theming).

For the other kinds of the new variant, add `compoundVariants` entries like the existing ones:

```ts
{ variant: 'info', kind: 'outline', class: 'bg-bg-info-default/10 text-text-info hover:bg-bg-info-default/20' },
```

### Change a size or the default

Edit the `size` entries, or `defaultVariants` at the end of `buttonVariants`, to change what every button gets without props.

## Updating

When a new kit version changes the button, `kit diff ui/button` shows what changed, and `kit update` applies it if you did not edit the files. If you added a variant, `[[vue:index.ts|react:variants.ts]]` is yours: `kit update` keeps it, and you merge the kit's change by hand. See [Updating](/docs/updating).

## API

<!--vue-->
<Props file="ui/button/Button.vue" />

Any other attribute (`type`, `aria-label`, `@click`…) goes to the rendered element.
<!--/vue-->
<!--react-->
<Props item="ui/button" />
<!--/react-->
