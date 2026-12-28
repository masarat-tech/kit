---
title: useNetwork
---

# useNetwork

Whether the browser is online, with callbacks when the connection drops and comes back.

## Installation

<Install item="[[vue:composables|react:hooks]]/useNetwork" />

## Usage

```ts
import { useNetwork } from '@/[[vue:composables|react:hooks]]';
import { warn, success } from '@/utils/toast';

// In [[vue:App.vue|react:App.tsx]], once:
const { isOnline[[vue:, initListeners|react:]] } = useNetwork({
  onOffline: () => warn('You are offline. Changes will not be saved.'),
  onOnline: () => success('Back online.'),
});
<!--vue-->
initListeners();
<!--/vue-->
```

[[vue:`initListeners()` must run in a component's `setup` (it registers on mount and cleans up on unmount); |react:The hook listens while the calling component is mounted (call it once, in `App`); ]]`onOffline` also runs on mount if the browser is already offline. `isOnline` is shared, so any component can read it to disable a save button.
