import { afterEach, describe, expect, it, vi } from 'vitest';
import { createApp, nextTick, type App as VueApp } from 'vue';
import { getActivePinia } from 'pinia';
import { createMemoryHistory } from 'vue-router';
import { http, HttpResponse } from 'msw';
import App from './App.vue';
import { createAppRouter } from './router';
import { setupApp } from './setup';
import { i18n } from '@/i18n';
import { resetFormatDefaults } from '@/utils/format';
import { resetTableConfig } from '@/lib/table';
import { resetApiErrorReader } from '@/utils/apiError';
import { resetUploadConfig } from '@/lib/upload';
import { useUiStore } from '@/stores/ui';
import { useFormMedia } from '@/composables/useFormMedia';
import { createMediaValue } from '@/composables/mediaValue';
import { created, requests, server, uploads } from '../tests/server';

// A project that is nothing like the starter: Django REST backend, ofetch, router, Pinia, vue-i18n
// with Arabic. The kit components and logic installed with `kit add` run against it unchanged.

const apps: { app: VueApp; root: HTMLElement }[] = [];
const lastApp = () => apps[apps.length - 1]!.app;

async function mountApp() {
  const app = createApp(App);
  const router = createAppRouter(createMemoryHistory());
  setupApp(app, router);
  await router.push('/orders');
  await router.isReady();
  const root = document.createElement('div');
  document.body.append(root);
  app.mount(root);
  apps.push({ app, root });
  return root;
}

const byId = (id: string) => document.querySelector<HTMLElement>(`[data-test-id="${id}"]`);
const text = () => document.body.textContent ?? '';
const button = (label: string) =>
  [...document.querySelectorAll('button')].find(
    (b) => b.textContent?.trim() === label || b.getAttribute('aria-label') === label
  );
const header = (label: string) =>
  [...document.querySelectorAll<HTMLElement>('thead span')].find((s) => s.textContent === label);
const waitForText = (expected: string | RegExp) =>
  vi.waitFor(() => (typeof expected === 'string' ? expect(text()).toContain(expected) : expect(text()).toMatch(expected)));
const lastRequest = () => requests[requests.length - 1];

async function type(id: string, value: string) {
  const input = byId(id) as HTMLInputElement;
  input.value = value;
  input.dispatchEvent(new Event('input', { bubbles: true }));
  await nextTick();
}

afterEach(() => {
  apps.splice(0).forEach(({ app, root }) => {
    app.unmount();
    root.remove();
  });
  document.body.innerHTML = '';
  requests.length = 0;
  created.length = 0;
  uploads.length = 0;
  i18n.global.locale.value = 'en';
  document.documentElement.removeAttribute('dir');
  document.documentElement.removeAttribute('data-theme');
  resetFormatDefaults();
  resetTableConfig();
  resetApiErrorReader();
  resetUploadConfig();
});

describe('orders table against a Django REST backend', () => {
  it('sends the project param names and shows the first page, formatted', async () => {
    await mountApp();
    await waitForText('Ann 1');

    const params = lastRequest()!.searchParams;
    expect(params.get('per_page')).toBe('10');
    expect(params.get('page')).toBe('1');
    expect(params.has('limit')).toBe(false);
    expect(params.has('sortKey')).toBe(false);
    expect(text()).toContain('$100.00');
    expect(text()).toContain('Mar 2024');
    expect(text()).not.toContain('Ann 11');
  });

  it('goes to the next page by the response `next` link', async () => {
    await mountApp();
    await waitForText('Ann 1');

    button('Next page')!.click();
    await waitForText('Ann 11');

    expect(lastRequest()!.searchParams.get('page')).toBe('2');
    expect(text()).not.toContain('Ann 1 ');
  });

  it('searches with q', async () => {
    await mountApp();
    await waitForText('Ann 1');

    await type('orders-search', 'chen');
    await vi.waitFor(() => expect(lastRequest()!.searchParams.get('q')).toBe('chen'));
    await waitForText('Chen 24');
    expect(text()).not.toContain('Ann 1');
  });

  it('writes the sort as ordering', async () => {
    await mountApp();
    await waitForText('Ann 1');

    header('Customer')!.click();
    await vi.waitFor(() => expect(lastRequest()!.searchParams.get('ordering')).toBe('customer'));
    expect(lastRequest()!.searchParams.has('sortKey')).toBe(false);
  });

  it('shows the translated empty state', async () => {
    await mountApp();
    await waitForText('Ann 1');

    await type('orders-search', 'zzz');
    await waitForText('No order matches your search.');
  });

  it('shows the error state and recovers on retry', async () => {
    server.use(http.get('http://localhost:8000/api/orders/', () => HttpResponse.json({ detail: 'down' }, { status: 500 })));
    await mountApp();
    await waitForText('Could not load orders');

    server.resetHandlers();
    button('Try again')!.click();
    await waitForText('Ann 1');
  });
});

describe('one locale switch', () => {
  it('moves the texts, the number and date formats and the direction', async () => {
    await mountApp();
    await waitForText('Ann 1');

    byId('toggle-language')!.click();
    await waitForText('العميل');

    expect(document.documentElement.dir).toBe('rtl');
    expect(text()).toMatch(/١٠٠/);
    expect(button('الصفحة التالية')).toBeDefined();
    expect(button('الصفحة 2')).toBeDefined();
    expect(text()).toContain('عميل جديد');
  });

  it('switches back', async () => {
    await mountApp();
    byId('toggle-language')!.click();
    await waitForText('العميل');
    byId('toggle-language')!.click();
    await waitForText('Customer');

    expect(document.documentElement.dir).toBe('ltr');
    expect(text()).toContain('$100.00');
  });
});

describe('customer form', () => {
  const open = async () => {
    await mountApp();
    await waitForText('Ann 1');
    byId('new-customer')!.click();
    await vi.waitFor(() => expect(byId('customer-form')).not.toBeNull());
  };
  const submit = () => byId('customer-form')!.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));

  it('shows the project translation, then the kit English default, for client rules', async () => {
    await open();
    submit();
    await waitForText('Name is required');

    await type('customer-email', 'not-an-email');
    submit();
    await waitForText(/Email must be a valid email/i);
  });

  it('puts a Django REST field error on the right field', async () => {
    await open();
    await type('customer-name', 'Ann');
    await type('customer-email', 'taken@example.com');
    await selectPlan();
    submit();

    await waitForText('A customer with this email already exists.');
    expect(created).toHaveLength(0);
  });

  it('saves a valid customer and closes the dialog', async () => {
    await open();
    await type('customer-name', 'Ann');
    await type('customer-email', 'ann@example.com');
    await selectPlan();
    submit();

    await vi.waitFor(() => expect(created).toHaveLength(1));
    expect(created[0]).toMatchObject({ name: 'Ann', email: 'ann@example.com', plan: 'pro' });
    await vi.waitFor(() => expect(byId('customer-form')).toBeNull());
  });

  async function selectPlan() {
    byId('customer-plan')!.querySelector('button')!.click();
    await vi.waitFor(() => expect(document.querySelector('[role="option"]')).not.toBeNull());
    [...document.querySelectorAll<HTMLElement>('[role="option"]')].find((o) => o.textContent?.includes('Pro'))!.click();
    await nextTick();
  }
});

describe('theme', () => {
  it('toggles dark mode', async () => {
    await mountApp();
    byId('toggle-dark')!.click();
    await nextTick();

    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
  });
});

describe('permissions as a flat list of strings', () => {
  it('shows the button only with the permission, and for an administrator', async () => {
    await mountApp();
    await waitForText('Ann 1');
    const ui = useUiStore(getActivePinia());
    expect(byId('new-customer')).not.toBeNull();

    ui.granted = [];
    await nextTick();
    expect(byId('new-customer')).toBeNull();

    ui.granted = ['*'];
    await nextTick();
    expect(byId('new-customer')).not.toBeNull();

    ui.granted = ['orders.view'];
    await nextTick();
    expect(byId('new-customer')).toBeNull();
  });
});

describe('uploads through one multipart endpoint that answers with a url', () => {
  it('sends the file with no context at all, and keeps the url as the reference', async () => {
    await mountApp();
    const { uploadFormMedia, extractMediaPayload } = lastApp().runWithContext(() => useFormMedia());
    const values = {
      logo: { ...createMediaValue(), file: new File(['x'], 'logo.png', { type: 'image/png' }), isChanged: true },
    };

    // This backend needs nothing besides the files, so the app declared no UploadContext.
    await uploadFormMedia(values);

    expect(uploads).toEqual([{ names: ['logo.png'] }]);
    expect(values.logo.mediaId).toBe('https://cdn.test/logo.png');
    expect(extractMediaPayload(values).mediaIdsToAdd).toEqual(['https://cdn.test/logo.png']);
  });
});
