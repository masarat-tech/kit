---
title: useNetwork
---

# useNetwork

Whether the browser is online, with callbacks when the connection drops and comes back.

## Installation

<Install item="composables/useNetwork" />

## Usage

```ts
import { useNetwork } from '@/composables';
import { warn, success } from '@/utils/toast';

// In App.vue, once:
const { isOnline, initListeners } = useNetwork({
  onOffline: () => warn('You are offline. Changes will not be saved.'),
  onOnline: () => success('Back online.'),
});
initListeners();
```

`initListeners()` must run in a component's `setup` (it registers on mount and cleans up on unmount); `onOffline` also runs on mount if the browser is already offline. `isOnline` is shared, so any component can read it to disable a save button.
