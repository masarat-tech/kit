---
title: useDarkTheme
---

# useDarkTheme

The light or dark choice: it follows the device until the user picks one, then remembers the pick.

## Installation

<Install item="[[vue:composables|react:hooks]]/useDarkTheme" />

## Usage

<!--vue-->
```vue
<script setup lang="ts">
  import { useDarkTheme } from '@/composables';

  const { isDark, toggleDark, theme } = useDarkTheme();
</script>

<template>
  <Button size="icon" :icon="isDark ? 'hugeicons--sun-03' : 'hugeicons--moon-02'" aria-label="Switch theme" test-id="theme" @click="toggleDark" />
</template>
```
<!--/vue-->
<!--react-->
```tsx
import { useDarkTheme } from '@/hooks';

function ThemeButton() {
  const { isDark, toggleDark, theme } = useDarkTheme();

  return <Button size="icon" icon={isDark ? 'hugeicons--sun-03' : 'hugeicons--moon-02'} aria-label="Switch theme" testId="theme" onClick={toggleDark} />;
}
```
<!--/react-->

- `isDark` is `true` when the dark theme is showing; [[vue:set it to pick one|react:`setDark(true)` picks one]].
- `toggleDark()` switches to the other.
- `theme` is the user's pick (`'light'`, `'dark'`) or `null` to follow the device. [[vue:Set it to `null`|react:Call `setTheme(null)`]] for a "System" option.

The pick is saved in local storage and applied as `data-theme` on `<html>`, which the [colour tokens](/docs/theming) read. Every call shares the same state.
