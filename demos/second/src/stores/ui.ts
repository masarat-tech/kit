import { defineStore } from 'pinia';
import { ref } from 'vue';
import { setFormatDefaults } from '@/utils/format';
import { i18n, LOCALE_TAGS, type AppLocale } from '@/i18n';

/** The app locale: one switch moves the texts, the number and date formats and the direction. */
export const useUiStore = defineStore('ui', () => {
  const locale = ref<AppLocale>('en');
  // What the signed-in user may do: a flat list of `resource.action` strings.
  const granted = ref<string[]>(['customers.create']);

  function setLocale(next: AppLocale) {
    locale.value = next;
    i18n.global.locale.value = next;
    setFormatDefaults({ locale: LOCALE_TAGS[next] });
    document.documentElement.lang = next;
    document.documentElement.dir = next === 'ar' ? 'rtl' : 'ltr';
  }

  return { locale, granted, setLocale };
});
