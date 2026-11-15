import { createPinia } from 'pinia';
import { VueQueryPlugin } from '@tanstack/vue-query';
import type { App } from 'vue';
import type { Router } from 'vue-router';
import { configureTable } from '@/lib/table';
import { configureUpload } from '@/lib/upload';
import { createQueryClient } from '@/lib/query-client';
import { setupYupLocale, createYupTranslator, defaultYupMessages } from '@/lib/yup';
import { setApiErrorReader } from '@/utils/apiError';
import { setNotifier } from '@/utils/toast';
import { createSonnerNotifier } from '@/utils/sonnerNotifier';
import { drfErrorReader, tableContract, tableFetcher, uploader } from '@/api/http';
import { i18n } from '@/i18n';

/** Wires the project's backend, texts and notifications once, then installs the plugins. */
export function setupApp(app: App, router: Router) {
  // Which backend every table talks to, and how errors from it are read.
  configureTable({ contract: tableContract, fetcher: tableFetcher });
  setApiErrorReader(drfErrorReader);
  configureUpload({ uploader });

  // Validation messages: this project's translations first, the kit's English defaults otherwise.
  const english = createYupTranslator(defaultYupMessages);
  setupYupLocale((key, values) =>
    i18n.global.te(key) ? i18n.global.t(key, values ?? {}) : english(key, values)
  );

  setNotifier(createSonnerNotifier((variant) => ({ title: variant, body: '' })));

  app.use(createPinia()).use(router).use(i18n).use(VueQueryPlugin, { queryClient: createQueryClient() });
}
