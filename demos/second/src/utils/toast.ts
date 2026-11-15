// The app's way to show a message. This file knows nothing about how a message is shown: it
// hands the message to the notifier registered with `setNotifier` (the starter registers the
// vue-sonner one from `./sonnerNotifier` in `main.ts`).

export type ToastVariant = 'info' | 'success' | 'error' | 'warn';

export interface ToastOptions {
  title?: string;
  body?: string;
  action?: () => void;
}

export type Notifier = (variant: ToastVariant, options: ToastOptions) => void;

let notifier: Notifier | null = null;
let warnedMissing = false;

/** Registers how messages are shown. Called once at startup. */
export function setNotifier(next: Notifier | null): void {
  notifier = next;
}

export function notify(variant: ToastVariant, options: ToastOptions) {
  if (notifier) {
    notifier(variant, options);
    return;
  }

  if (import.meta.env.DEV && !warnedMissing) {
    warnedMissing = true;
    // eslint-disable-next-line no-console
    console.warn('[toast] No notifier registered, messages are dropped. Call setNotifier().');
  }
}

export const info = (title?: string, body?: string, action?: () => void) =>
  notify('info', { title, body, action });

export const success = (body?: string) => notify('success', { body });

export const error = (body?: string) => notify('error', { body });

export const warn = (body?: string) => notify('warn', { body });
