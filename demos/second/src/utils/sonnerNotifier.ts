import { toast } from 'vue-sonner';
import { h } from 'vue';
import { CustomToast } from '@/components/ui/sonner';
import Icon from '@/components/icon/Icon.vue';
import type { Notifier, ToastVariant } from './toast';

// The vue-sonner binding for the notifier port in `./toast`. Swap this file (and the call to
// `setNotifier` in `main.ts`) to show messages with any other library.

const VARIANTS = {
  info: {
    method: toast.info,
    defaultTitle: 'Info',
    defaultBody: 'Information',
    icon: 'hugeicons--information-circle',

    iconClass: 'self-start mt-1 bg-blue-600 p-1.5 rounded-md !size-6 !justify-center !items-center',
    closeClass: 'hover:!bg-blue-600 hover:!border-blue-600',
  },
  success: {
    method: toast.success,
    defaultTitle: 'Success',
    defaultBody: 'Success',
    icon: 'hugeicons--tick-02',
    iconClass:
      'self-start mt-1 bg-success-900 p-1.5 rounded-md !size-6 !justify-center !items-center',
    closeClass: 'hover:!bg-success-900 hover:!border-success-900',
  },
  warn: {
    method: toast.warning,
    defaultTitle: 'Warning',
    defaultBody: 'Warning',
    icon: 'hugeicons--alert-02',
    iconClass:
      'self-start mt-1 bg-yellow-600 p-1.5 rounded-md !size-6 !justify-center !items-center',
    closeClass: 'hover:!bg-yellow-600 hover:!border-yellow-600',
  },
  error: {
    method: toast.error,
    defaultTitle: 'Error',
    defaultBody: 'An error occurred',
    icon: 'hugeicons--cancel-circle',
    iconClass: 'self-start mt-1 bg-red-600 p-1.5 rounded-md !size-6 !justify-center !items-center',
    closeClass: 'hover:!bg-red-600 hover:!border-red-600',
  },
} as const;

/** The title and body shown when a message has none. Pass your own to translate them. */
export type NotifierDefaults = (variant: ToastVariant) => { title: string; body: string };

const englishDefaults: NotifierDefaults = (variant) => ({
  title: VARIANTS[variant].defaultTitle,
  body: VARIANTS[variant].defaultBody,
});

export const createSonnerNotifier =
  (defaults: NotifierDefaults = englishDefaults): Notifier =>
  (variant, options) => {
    const config = VARIANTS[variant];
    const fallback = defaults(variant);
    const title = options.title || fallback.title;
    const body = options.body || fallback.body;

    config.method(
      h(CustomToast, {
        title,
        body,
        onClick: options.action,
      }),
      {
        icon: h(Icon, { icon: config.icon, class: 'size-4 text-white' }),
        class: options.action ? 'cursor-pointer' : '',
        classes: {
          icon: config.iconClass,
          closeButton: config.closeClass,
        },
      }
    );
  };

export const sonnerNotifier = createSonnerNotifier();
