<script setup lang="ts">
  import { useI18n } from 'vue-i18n';
  import { Button, ErrorBoundary, Toaster } from '@/components';
  import { useDarkTheme } from '@/composables/useDarkTheme';
  import { useUiStore } from '@/stores/ui';

  const { t } = useI18n();
  const ui = useUiStore();
  const { isDark, toggleDark } = useDarkTheme();
</script>

<template>
  <ErrorBoundary>
    <main class="mx-auto flex max-w-5xl flex-col gap-6 p-6">
      <header class="flex flex-wrap items-center gap-3">
        <h1 class="text-2xl font-bold">{{ t('app.title') }}</h1>
        <Button variant="ghost" test-id="toggle-dark" @click="toggleDark">
          {{ isDark ? t('app.light') : t('app.dark') }}
        </Button>
        <Button
          variant="ghost"
          test-id="toggle-language"
          @click="ui.setLocale(ui.locale === 'en' ? 'ar' : 'en')"
        >
          {{ t('app.language') }}
        </Button>
      </header>
      <RouterView />
    </main>
    <Toaster />
  </ErrorBoundary>
</template>
