---
title: Image viewer
---

# Image viewer

A full-screen viewer for one picture or a gallery: zoom, pan, rotate, flip, actual size, full screen, download, arrows, swipe and thumbnails.

<Example name="image-viewer/Demo" />

## Installation

<Install item="image-viewer" />

## Usage

<!--vue-->
```vue
<ImageViewer v-model:open="open" v-model:index="index" :images="images" loop />
<ImageViewer :images="images"><template #trigger><button type="button">Open</button></template></ImageViewer>
```
<!--/vue-->
<!--react-->
```tsx
<ImageViewer open={open} onOpenChange={setOpen} index={index} onIndexChange={setIndex} images={images} loop />
<ImageViewer images={images} trigger={<button type="button">Open</button>} />
```
<!--/react-->

`images` is a url or a list of urls or `{ src, alt, thumbnail, name, caption }`. With one image the list controls hide. The keys `+` and `-` zoom, `0` fits, `R` rotates and the arrows move. Pick the toolbar with `actions` and add your own [[vue:in the `actions` slot|react:with `renderActions`]]; every text is in `labels`. It is built on the dialog, so Esc closes it and focus stays inside.

## API

<!--vue-->
<Props file="image-viewer/ImageViewer.vue" />
<!--/vue-->
<!--react-->
<Props item="image-viewer" />
<!--/react-->
