---
title: Button
---

<script setup>
import Demo from '../examples/button/Demo.vue';
import Variants from '../examples/button/Variants.vue';
import Outline from '../examples/button/Outline.vue';
import Sizes from '../examples/button/Sizes.vue';
import WithIcon from '../examples/button/WithIcon.vue';
import Loading from '../examples/button/Loading.vue';
import AsLink from '../examples/button/AsLink.vue';
</script>

# Button

A button with variants, sizes, an icon and a loading state.

<Preview>
  <Demo />
  <template #code>

<<< @/examples/button/Demo.vue

  </template>
</Preview>

## Installation

<Install item="ui/button">
<template #manual>

<!--@include: ../.vitepress/generated/files/ui__button.md-->

</template>
</Install>

It also brings `icon` and `utils/index` (the `cn()` helper), which it uses.

## Usage

```vue
<script setup lang="ts">
  import { Button } from '@/components';
</script>

<template>
  <Button test-id="save">Save</Button>
</template>
```

`test-id` is required on every button: it becomes `data-test-id`, so tests find the button without depending on its text.

## Examples

### Variants

<Preview>
  <Variants />
  <template #code>

<<< @/examples/button/Variants.vue

  </template>
</Preview>

### Outline

`outline` works with every colour variant.

<Preview>
  <Outline />
  <template #code>

<<< @/examples/button/Outline.vue

  </template>
</Preview>

### Sizes

`icon`, `icon-sm` and `icon-lg` make a square button for an icon alone. Give it an `aria-label`.

<Preview>
  <Sizes />
  <template #code>

<<< @/examples/button/Sizes.vue

  </template>
</Preview>

### With an icon

`icon` takes an icon name from the [Hugeicons](https://hugeicons.com) set: `hugeicons--<name>`. `icon-position="right"` puts it after the text.

<Preview>
  <WithIcon />
  <template #code>

<<< @/examples/button/WithIcon.vue

  </template>
</Preview>

### Loading

`loading` shows a spinner and disables the button, so it cannot be clicked twice.

<Preview>
  <Loading />
  <template #code>

<<< @/examples/button/Loading.vue

  </template>
</Preview>

### As a link

`as="a"` renders a link that looks like a button. `as-child` passes the styles to your own element, such as a `RouterLink`.

<Preview>
  <AsLink />
  <template #code>

<<< @/examples/button/AsLink.vue

  </template>
</Preview>

## Customizing

The button is your code now: `src/components/ui/button/`. Its looks live in one place, `buttonVariants` in `index.ts`, built with [class-variance-authority](https://cva.style).

### Add a variant

Add a key to `variant`. The type of the `variant` prop follows, so `<Button variant="info">` type-checks right away:

```ts{8}
// src/components/ui/button/index.ts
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

For an outline look of the new variant, add a `compoundVariants` entry like the existing ones:

```ts
{ variant: 'info', outline: true, class: 'bg-bg-info-default/10 text-text-info hover:bg-bg-info-default/20' },
```

### Change a size or the default

Edit the `size` entries, or `defaultVariants` at the end of `buttonVariants`, to change what every button gets without props.

## Updating

When a new kit version changes the button, `kit diff ui/button` shows what changed, and `kit update` applies it if you did not edit the files. If you added a variant, `index.ts` is yours: `kit update` keeps it, and you merge the kit's change by hand. See [Updating](/docs/updating).

## API

<Props file="ui/button/Button.vue" />

Any other attribute (`type`, `aria-label`, `@click`…) goes to the rendered element.
