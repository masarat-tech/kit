<script setup lang="ts">
  import { ref, shallowReactive } from 'vue';
  import { useForm } from 'vee-validate';
  import { toTypedSchema } from '@vee-validate/yup';
  import * as yup from 'yup';
  import type { ColumnDef } from '@tanstack/vue-table';
  import {
    Button,
    Dialog,
    EmptyPlaceholder,
    ErrorBoundary,
    ErrorPlaceholder,
    Field,
    Image,
    Table,
    Toaster,
  } from '@/components';
  import { useDarkTheme } from '@/composables/useDarkTheme';
  import { setupYupLocale } from '@/lib/yup';
  import { success, setNotifier } from '@/utils/toast';
  import { createSonnerNotifier } from '@/utils/sonnerNotifier';
  import {
    formatCurrency,
    formatDate,
    formatDuration,
    formatFileSize,
    configureFormatReactivity,
    formatRelativeTime,
    setFormatDefaults,
  } from '@/utils/format';

  setupYupLocale();
  // The formatters are framework-free: this makes the format defaults reactive in Vue.
  configureFormatReactivity(shallowReactive);
  setNotifier(createSonnerNotifier((variant) => ({ title: variant, body: '' })));

  const { isDark, toggleDark } = useDarkTheme();
  const locale = ref<'en-US' | 'ar-EG'>('en-US');
  const toggleLocale = () => {
    locale.value = locale.value === 'en-US' ? 'ar-EG' : 'en-US';
    setFormatDefaults({ locale: locale.value });
    document.documentElement.dir = locale.value === 'ar-EG' ? 'rtl' : 'ltr';
  };

  const schema = toTypedSchema(
    yup.object({
      name: yup.string().required(),
      password: yup.string().min(6).required(),
      country: yup.string().required(),
    })
  );
  const { handleSubmit } = useForm({ validationSchema: schema });
  const onSubmit = handleSubmit((values) => success(`Saved ${values.name}`));

  interface Row {
    id: number;
    name: string;
    amount: number;
    createdAt: string;
  }
  const columns: ColumnDef<Row, unknown>[] = [
    { accessorKey: 'name', header: 'Name' },
    { accessorKey: 'amount', header: 'Amount', cell: ({ row }) => formatCurrency(row.original.amount) },
    { accessorKey: 'createdAt', header: 'Created', cell: ({ row }) => formatDate(row.original.createdAt) },
  ];
  const rows: Row[] = [
    { id: 1, name: 'Ann', amount: 1234.5, createdAt: '2024-03-05T10:00:00Z' },
    { id: 2, name: 'Omar', amount: 99, createdAt: '2024-04-01T08:30:00Z' },
  ];

  const open = ref(false);
  const countries = [
    { label: 'Egypt', value: 'eg' },
    { label: 'Germany', value: 'de' },
  ];
</script>

<template>
  <ErrorBoundary>
    <main class="mx-auto flex max-w-3xl flex-col gap-8 p-6" data-test-id="demo">
      <header class="flex flex-wrap items-center gap-3">
        <h1 class="text-2xl font-bold">Kit demo</h1>
        <Button variant="ghost" test-id="toggle-dark" @click="toggleDark">{{ isDark ? 'Light' : 'Dark' }}</Button>
        <Button variant="ghost" test-id="toggle-locale" @click="toggleLocale">{{ locale }}</Button>
        <Button test-id="open-dialog" @click="open = true">Open dialog</Button>
      </header>

      <section class="flex flex-col gap-2" data-test-id="formats">
        <p>{{ formatCurrency(1234.5) }} · {{ formatDate('2024-03-05T10:00:00Z') }}</p>
        <p>{{ formatFileSize(1_500_000) }} · {{ formatDuration(3723, { style: 'clock' }) }}</p>
        <p>{{ formatRelativeTime(new Date(Date.now() - 3 * 3600_000)) }}</p>
      </section>

      <form class="flex flex-col gap-4" @submit.prevent="onSubmit">
        <Field.Text name="name" label="Name" test-id="f-name" />
        <Field.Password name="password" label="Password" test-id="f-password" />
        <Field.Select name="country" label="Country" :options="countries" option-label="label" option-value="value" test-id="f-country" />
        <Field.FileUpload name="docs" label="Documents" test-id="f-docs" />
        <Button type="submit" test-id="save">Save</Button>
      </form>

      <Table :columns="columns" :value="rows" />
      <Table :columns="columns" :value="[]" />
      <Table :columns="columns" :value="[]" is-error :error-action="() => success('retry')" />

      <ErrorPlaceholder title="Custom error" icon="hugeicons--wifi-error-01" />
      <EmptyPlaceholder />
      <Image class="size-24" />

      <Dialog v-model:open="open" title="Hello" description="A kit dialog">Body</Dialog>
    </main>
    <Toaster />
  </ErrorBoundary>
</template>
