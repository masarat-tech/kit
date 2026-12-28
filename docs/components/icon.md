---
title: Icon
---

# Icon

An icon from the [Hugeicons](https://hugeicons.com) set, by name. Icons are CSS (from `@iconify/tailwind4`), so only the ones you use end up in the build.

<Example name="icon/Demo" />

## Installation

<Install item="icon" />

The icon set comes with the styles: `kit add` installs `@iconify/tailwind4` and `@iconify-json/hugeicons`, and `css/index.css` loads the plugin.

## Usage

<!--vue-->
```vue
<Icon icon="hugeicons--home-01" />
<Icon icon="hugeicons--star" size="lg" class="text-text-warning" />
```
<!--/vue-->
<!--react-->
```tsx
<Icon icon="hugeicons--home-01" />
<Icon icon="hugeicons--star" size="lg" className="text-text-warning" />
```
<!--/react-->

Names are `hugeicons--<name>`; find them on [Iconify](https://icon-sets.iconify.design/hugeicons/). Write the full name in your code (not built from parts at runtime), so Tailwind can find it.

`size` goes from `2xs` (8px) through `md` (16px, the default), `lg` (20px), `xl` (24px), up to `7xl` (64px). The icon takes the text colour. `colored` keeps an icon's own colours (for multi-colour sets).

Icons are decorative to screen readers. A button with only an icon needs an `aria-label`; [Button](/components/button) takes the icon through its `icon` prop.

## Another icon set

Add the set's package (`@iconify-json/lucide`) and its prefix in `css/index.css`:

```css
@plugin '@iconify/tailwind4' {
  prefixes: 'hugeicons', 'lucide';
  scale: 1.5;
}
```

then use `icon="lucide--house"`.

## API

<!--vue-->
<Props file="icon/Icon.vue" />
<!--/vue-->
<!--react-->
<Props item="icon" />
<!--/react-->
