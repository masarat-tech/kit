---
title: Image viewer
---

# Image viewer

A full-screen viewer for one picture or a gallery: zoom, pan, rotate, flip, actual size, full screen, download, arrows, swipe and thumbnails.

<Example name="image-viewer/Demo" />

## Installation

<Install item="image-viewer" />

## Usage

```vue
<ImageViewer v-model:open="open" v-model:index="index" :images="images" loop />
<ImageViewer :images="images"><template #trigger><button type="button">Open</button></template></ImageViewer>
```

`images` is a url or a list of urls or `{ src, alt, thumbnail, name, caption }`. With one image the list controls hide. The keys `+` and `-` zoom, `0` fits, `R` rotates and the arrows move. Pick the toolbar with `actions` and add your own in the `actions` slot; every text is in `labels`. It is built on the dialog, so Esc closes it and focus stays inside.

## API

<Props file="image-viewer/ImageViewer.vue" />
