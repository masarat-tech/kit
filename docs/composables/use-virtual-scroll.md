---
title: useVirtualScroll
---

# useVirtualScroll

Renders only the rows of a long list that are in view, so 10,000 rows scroll as smoothly as 20. The [`InfiniteScroll`](/components/infinite-scroll#virtual-scrolling) box uses it with `virtual`; use it directly for your own layout.

## Installation

<Install item="[[vue:composables|react:hooks]]/useVirtualScroll" />

## Usage

<!--vue-->
```vue
<script setup lang="ts">
  import { ref } from 'vue';
  import { useVirtualScroll } from '@/composables';

  const container = ref<HTMLElement | null>(null);
  const { visibleItems, totalHeight, offsetTop } = useVirtualScroll({
    containerRef: container,
    items: () => rows.value,
    itemHeight: 40,
  });
</script>

<template>
  <div ref="container" class="h-96 overflow-auto">
    <div :style="{ height: `${totalHeight}px`, position: 'relative' }">
      <div :style="{ transform: `translateY(${offsetTop}px)` }">
        <div v-for="row in visibleItems" :key="row.id" class="h-10">{{ row.label }}</div>
      </div>
    </div>
  </div>
</template>
```
<!--/vue-->
<!--react-->
```tsx
import { useState } from 'react';
import { useVirtualScroll } from '@/hooks';

function List({ rows }: { rows: { id: number; label: string }[] }) {
  // Hold the scrolling element in state, so the hook re-runs when it mounts.
  const [container, setContainer] = useState<HTMLElement | null>(null);
  const { visibleItems, totalHeight, offsetTop } = useVirtualScroll({ container, items: rows, itemHeight: 40 });

  return (
    <div ref={setContainer} className="h-96 overflow-auto">
      <div style={{ height: totalHeight, position: 'relative' }}>
        <div style={{ transform: `translateY(${offsetTop}px)` }}>
          {visibleItems.map((row) => (
            <div key={row.id} className="h-10">{row.label}</div>
          ))}
        </div>
      </div>
    </div>
  );
}
```
<!--/react-->

Every row must be `itemHeight` pixels tall. `overscan` (5) renders a few rows beyond the edges so fast scrolling does not show gaps; `enabled: false` renders everything.
