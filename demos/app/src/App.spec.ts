import { describe, it, expect, afterEach, vi } from 'vitest';
import { flushPromises, mount, type VueWrapper } from '@vue/test-utils';
import { defineComponent, h } from 'vue';
import App from './App.vue';
import { ErrorBoundary } from '@/components';
import { resetFormatDefaults } from '@/utils/format';

// The demo app uses the kit with no Pinia, Router, Query or i18n: only what `kit add` installed.

const mounted: VueWrapper[] = [];
const mountApp = () => {
  const wrapper = mount(App, { attachTo: document.body });
  mounted.push(wrapper as VueWrapper);
  return wrapper;
};
const byId = (wrapper: VueWrapper, id: string) => wrapper.find(`[data-test-id="${id}"]`);

afterEach(() => {
  mounted.splice(0).forEach((wrapper) => wrapper.unmount());
  resetFormatDefaults();
  document.documentElement.removeAttribute('data-theme');
  document.documentElement.removeAttribute('dir');
  document.body.innerHTML = '';
});

describe('formatters', () => {
  it('render in the page', () => {
    const text = byId(mountApp(), 'formats').text();

    expect(text).toContain('$1,234.50');
    expect(text).toContain('Mar, 2024');
    expect(text).toContain('1.50 MB');
    expect(text).toContain('1:02:03');
    expect(text).toContain('3 hours ago');
  });

  it('switch to Arabic digits and RTL with the locale toggle', async () => {
    const wrapper = mountApp();
    await byId(wrapper, 'toggle-locale').trigger('click');

    expect(document.documentElement.dir).toBe('rtl');
    expect(byId(wrapper, 'formats').text()).toContain('١');
  });
});

describe('table', () => {
  it('shows rows, the empty state and the error state with a retry button', async () => {
    const wrapper = mountApp();
    const text = wrapper.text();

    expect(text).toContain('Ann');
    expect(text).toContain('$99.00');
    expect(text).toContain('No Data Found');
    expect(text).toContain('Failed to load data');
    expect(wrapper.findAll('button').some((button) => button.text() === 'Retry')).toBe(true);
  });
});

describe('form', () => {
  it('shows the yup messages for empty required fields', async () => {
    const wrapper = mountApp();
    await wrapper.find('form').trigger('submit');

    await vi.waitFor(() => expect(wrapper.text()).toMatch(/is required/i));
  });

  it('keeps typed values and the password toggle works', async () => {
    const wrapper = mountApp();
    const name = wrapper.find('input[name="name"]');
    await name.setValue('Ann');

    expect((name.element as HTMLInputElement).value).toBe('Ann');
    const password = wrapper.find('input[name="password"]');
    expect(password.attributes('type')).toBe('password');
    await wrapper.find('button[aria-label="Show password"]').trigger('click');
    expect(wrapper.find('input[name="password"]').attributes('type')).toBe('text');
  });

  it('loads the async file upload field', async () => {
    const wrapper = mountApp();

    await vi.waitFor(() => expect(wrapper.text()).toContain('Documents'));
  });
});

describe('theme and dialog', () => {
  it('toggles the theme', async () => {
    const wrapper = mountApp();
    await byId(wrapper, 'toggle-dark').trigger('click');

    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
  });

  it('opens the dialog', async () => {
    const wrapper = mountApp();
    await byId(wrapper, 'open-dialog').trigger('click');
    await flushPromises();

    expect(document.body.textContent).toContain('A kit dialog');
  });
});

describe('placeholders and image', () => {
  it('shows the error icon, the empty state and the built-in image placeholder', () => {
    const wrapper = mountApp();

    expect(wrapper.find('span.hugeicons--wifi-error-01').exists()).toBe(true);
    expect(wrapper.text()).toContain('Custom error');
    expect(wrapper.text()).toContain('No Data Found');
    expect(wrapper.find('img').attributes('src')).toMatch(/^data:image\/svg\+xml,/);
  });
});

describe('ErrorBoundary', () => {
  it('shows the fallback and recovers on retry', async () => {
    let fail = true;
    const Broken = defineComponent({
      setup: () => () => {
        if (fail) throw new Error('boom');
        return h('p', 'fine now');
      },
    });
    const wrapper = mount(ErrorBoundary, { slots: { default: () => h(Broken) } });
    await flushPromises();
    expect(wrapper.text()).toContain('Something went wrong');

    fail = false;
    await wrapper.find('button').trigger('click');
    await flushPromises();
    expect(wrapper.text()).toContain('fine now');
  });
});
