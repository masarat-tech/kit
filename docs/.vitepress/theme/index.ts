import DefaultTheme from 'vitepress/theme';
import type { Theme } from 'vitepress';
import { useData } from 'vitepress';
import { h, watchEffect } from 'vue';
import { createRouter, createMemoryHistory } from 'vue-router';
import { VueQueryPlugin } from '@tanstack/vue-query';
import { createQueryClient } from '@/lib/queryClient';
import { setupYupLocale } from '@masarat-tech/kit-core/lib/yup';
import { Toaster } from '@/components';
import '../kit/css/preview.css';
import './docs.css';
import Preview from './Preview.vue';
import Install from './Install.vue';
import Props from './Props.vue';
import ReactHost from './ReactHost.vue';
import FrameworkSwitch from './FrameworkSwitch.vue';
import { useDemoBackend } from './demoBackend';

export default {
  extends: DefaultTheme,
  // One Toaster for the whole site, as an app mounts it once in App.vue.
  // On a React page it is React's Toaster, which the React components' toasts go to.
  Layout: () => {
    const { page } = useData();
    return h(DefaultTheme.Layout, null, {
      'layout-bottom': () => (page.value.relativePath.startsWith('react/') ? h(ReactHost, { toaster: true }) : h(Toaster)),
      'nav-bar-content-before': () => h(FrameworkSwitch),
      'nav-screen-content-before': () => h(FrameworkSwitch),
    });
  },
  enhanceApp({ app }) {
    // Some kit components read the router; previews get a harmless one. Tables need the query client.
    app.use(createRouter({ history: createMemoryHistory(), routes: [{ path: '/:p(.*)*', component: { render: () => null } }] }));
    app.use(VueQueryPlugin, { queryClient: createQueryClient() });
    setupYupLocale();
    useDemoBackend();
    app.component('Preview', Preview);
    app.component('Install', Install);
    app.component('Props', Props);
  },
  setup() {
    // The kit's colours follow data-theme; VitePress toggles a dark class. Keep them together.
    const { isDark } = useData();
    watchEffect(() => {
      if (typeof document !== 'undefined') document.documentElement.dataset.theme = isDark.value ? 'dark' : 'light';
    });
  },
} satisfies Theme;
