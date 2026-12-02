---
title: useDarkTheme
---

# useDarkTheme

The light or dark choice: it follows the device until the user picks one, then remembers the pick.

## Installation

<Install item="composables/useDarkTheme" />

## Usage

```vue
<script setup lang="ts">
  import { useDarkTheme } from '@/composables';

  const { isDark, toggleDark, theme } = useDarkTheme();
</script>

<template>
  <Button size="icon" :icon="isDark ? 'hugeicons--sun-03' : 'hugeicons--moon-02'" aria-label="Switch theme" test-id="theme" @click="toggleDark" />
</template>
```

- `isDark` is `true` when the dark theme is showing; set it to pick one.
- `toggleDark()` switches to the other.
- `theme` is the user's pick (`'light'`, `'dark'`) or `null` to follow the device. Set it to `null` for a "System" option.

The pick is saved in local storage and applied as `data-theme` on `<html>`, which the [colour tokens](/docs/theming) read. Every call shares the same state.
