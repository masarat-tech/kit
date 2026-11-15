# Toasts and notifications

Toasts are split in two so you can change the library, the look and the kinds of message separately.

| Piece | File | Package or copy | You change it by |
| --- | --- | --- | --- |
| The port | `utils/toast` | package | `setNotifier`, declaration merging |
| The vue-sonner binding | `utils/sonnerNotifier` | copy | editing the file |
| The card layout | `components/ui/sonner/CustomToast.vue` | copy | editing the file |
| Colors, position, close icon | `components/ui/sonner/Sonner.vue` | copy | props or editing the file |

## Showing a message

```ts
import { success, error, info, warn, notify } from '@/utils/toast';

success('Saved');
error('Could not save');
notify('info', { title: 'Heads up', body: 'Maintenance tonight', duration: 8000 });
```

`ToastOptions` is `{ title, body, action, duration }`. `action` makes the toast clickable.

## Register the notifier once

```ts
import { setNotifier } from '@/utils/toast';
import { createSonnerNotifier } from '@/utils/sonnerNotifier';

setNotifier(createSonnerNotifier());
```

Mount the toaster once in `App.vue`:

```vue
<Toaster position="bottom-center" :duration="6000" />
```

## Change the default texts

A message with no title or body gets one from the notifier. Translate them:

```ts
setNotifier(createSonnerNotifier((variant) => ({ title: t(`toast.${variant}.title`), body: t(`toast.${variant}.body`) })));
```

## Change the design

- **Colors per variant:** the `TOAST_COLORS` object in `Sonner.vue`. Point them at your tokens.
- **Icon and accent per variant:** the `VARIANTS` table in `sonnerNotifier.ts` (icon name, icon box classes, close hover classes).
- **Layout of the card** (title, body, progress bar): `CustomToast.vue`.
- **Position and default duration:** props on `<Toaster>`.

These are copies: edit them freely.

## Add a variant

The four kinds are a global interface you can extend. Say you want `loading`:

```ts
// src/types/toast.d.ts
declare global {
  interface ToastVariants {
    loading: true;
  }
}
export {};
```

Now `notify('loading', ...)` type-checks, and `ToastVariant` includes it. Type-check also fails in `sonnerNotifier.ts` until you add a `loading` entry to `VARIANTS`, which is the reminder to define how it looks.

## Add your own fields

Need an icon or a position on each message? Declare the field the same way:

```ts
declare global {
  interface ToastExtras {
    icon?: string;
  }
}
export {};
```

Read `options.icon` in your notifier.

## Use another library

Replace `sonnerNotifier.ts` with a function `(variant, options) => void` for your library, and pass it to `setNotifier`. Nothing else changes.

::: info Known limit
The progress bar in `CustomToast.vue` uses the message's `duration`, and 5000 ms when the message has none. If you set a different default on `<Toaster>`, also change that default in `CustomToast.vue`.
:::
