---
title: Toast
---

# Toast

Short messages in a corner of the screen: one function call per message, no setup besides mounting the toaster once.

<Example name="toast/Demo" />

## Installation

<Install item="utils/toast" />

<Install item="ui/sonner" />

`utils/toast` holds the functions; `ui/sonner` is the `Toaster` that shows them (it installs `[[vue:vue-sonner|react:sonner]]`). Mount the toaster once:

<!--vue-->
```vue
<!-- src/App.vue -->
<script setup lang="ts">
  import { Toaster } from '@/components';
</script>

<template>
  <RouterView />
  <Toaster />
</template>
```
<!--/vue-->
<!--react-->
```tsx
// src/App.tsx
import { Outlet } from 'react-router';
import { Toaster } from '@/components';

export function App() {
  return (
    <>
      <Outlet />
      <Toaster />
    </>
  );
}
```
<!--/react-->

`position` (`[[vue:top-right|react:topRight]]`) and `duration` (5000 ms) set where and how long.

## Usage

```ts
import { success, error, warn, info, notify } from '@/utils/toast';

success('Your changes were saved.');
error('The file is larger than 10 MB.');
warn('Your session ends in 5 minutes.');
info('New version', 'Reload to get the latest features.');
notify('success', { title: 'Exported', body: 'users.csv is ready.', duration: 10000, action: openFile });
```

Each message gets a title from its kind ("Success", "Error"…). For API errors, pass the text from [`getApiErrorMessage`](/utils/api-error), never the raw response. To toast every failed mutation in one place, pass `onMutationError` to the [query client](/lib/backend#the-query-client).

## Translating

```ts
import { setToastLabels } from '@/utils/toast';

setToastLabels(() => ({
  success: { title: t('toast.success'), body: t('toast.saved') },
  error: { title: t('toast.error'), body: t('toast.failed') },
  warn: { title: t('toast.warning'), body: '' },
  info: { title: t('toast.info'), body: '' },
}));
```

It takes a function, so the titles follow a language switch.

## Customizing

`utils/toast.ts` is the only file that knows about [[vue:vue-sonner|react:sonner]]: its `show()` picks the icon and colours of each kind. To use another toast library, rewrite `show()`; every caller keeps working. `[[vue:ui/sonner/CustomToast.vue|react:ui/sonner/CustomToast.tsx]]` is the message's layout.

## API

### Toaster

<!--vue-->
<Props file="ui/sonner/Sonner.vue" />
<!--/vue-->
<!--react-->
<Props item="ui/sonner" type="ToasterOwnProps" />
<!--/react-->
