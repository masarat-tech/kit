---
title: Image
---

# Image

An `<img>` that shows a placeholder while it loads and when the URL fails, instead of the browser's broken-image icon. The placeholder follows light and dark mode.

<Example name="image/Demo" />

## Installation

<Install item="image" />

## Usage

<!--vue-->
```vue
<Image :src="product.photoUrl" :alt="product.name" class="aspect-square w-full object-cover" />
```
<!--/vue-->
<!--react-->
```tsx
<Image src={product.photoUrl} alt={product.name} className="aspect-square w-full object-cover" />
```
<!--/react-->

`fallback` replaces the placeholder with your own image URL. Always pass `alt`: what the image shows, or `""` when it is decorative.

## API

<!--vue-->
<Props file="image/Image.vue" />
<!--/vue-->
<!--react-->
<Props item="image" />
<!--/react-->
