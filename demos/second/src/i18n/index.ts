import { createI18n } from 'vue-i18n';

export type AppLocale = 'en' | 'ar';

const messages = {
  en: {
    app: { title: 'Orders', dark: 'Dark', light: 'Light', language: 'العربية', newCustomer: 'New customer' },
    orders: {
      search: 'Search customers',
      status: 'Status',
      all: 'All statuses',
      paid: 'Paid',
      pending: 'Pending',
      cancelled: 'Cancelled',
      id: 'Order',
      customer: 'Customer',
      total: 'Total',
      created: 'Created',
    },
    table: {
      noResultsTitle: 'No orders found',
      noSearchResults: 'No order matches your search.',
      noFilterResults: 'No order matches these filters.',
      previous: 'Previous',
      next: 'Next',
      rowsPerPage: 'Rows per page:',
      errorTitle: 'Could not load orders',
      errorDescription: 'The server did not answer. Please try again.',
      retry: 'Try again',
      firstPage: 'First page',
      previousPage: 'Previous page',
      nextPage: 'Next page',
      lastPage: 'Last page',
      page: 'Page {page}',
    },
    customer: {
      title: 'New customer',
      name: 'Name',
      email: 'Email',
      phone: 'Phone',
      plan: 'Plan',
      save: 'Save customer',
      saved: 'Customer saved',
    },
    yup: { mixed: { required: '{path} is required' } },
  },
  ar: {
    app: { title: 'الطلبات', dark: 'داكن', light: 'فاتح', language: 'English', newCustomer: 'عميل جديد' },
    orders: {
      search: 'ابحث عن عميل',
      status: 'الحالة',
      all: 'كل الحالات',
      paid: 'مدفوع',
      pending: 'قيد الانتظار',
      cancelled: 'ملغي',
      id: 'الطلب',
      customer: 'العميل',
      total: 'الإجمالي',
      created: 'تاريخ الإنشاء',
    },
    table: {
      noResultsTitle: 'لا توجد طلبات',
      noSearchResults: 'لا يوجد طلب يطابق بحثك.',
      noFilterResults: 'لا يوجد طلب يطابق هذه المرشحات.',
      previous: 'السابق',
      next: 'التالي',
      rowsPerPage: 'عدد الصفوف:',
      errorTitle: 'تعذر تحميل الطلبات',
      errorDescription: 'لم يستجب الخادم. حاول مرة أخرى.',
      retry: 'حاول مجددا',
      firstPage: 'الصفحة الأولى',
      previousPage: 'الصفحة السابقة',
      nextPage: 'الصفحة التالية',
      lastPage: 'الصفحة الأخيرة',
      page: 'الصفحة {page}',
    },
    customer: {
      title: 'عميل جديد',
      name: 'الاسم',
      email: 'البريد الإلكتروني',
      phone: 'الهاتف',
      plan: 'الباقة',
      save: 'حفظ العميل',
      saved: 'تم حفظ العميل',
    },
    yup: { mixed: { required: '{path} مطلوب' } },
  },
};

export const i18n = createI18n({ legacy: false, locale: 'en', fallbackLocale: 'en', messages });

export const LOCALE_TAGS: Record<AppLocale, string> = { en: 'en-US', ar: 'ar-EG' };
