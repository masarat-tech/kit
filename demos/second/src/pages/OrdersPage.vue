<script setup lang="ts">
  import { computed, ref, watch } from 'vue';
  import { useI18n } from 'vue-i18n';
  import type { ColumnDef } from '@tanstack/vue-table';
  import { Button, Field, Table } from '@/components';
  import { useDataTable } from '@/composables/useDataTable';
  import { useCan } from '@/composables/useCan';
  import { formatCurrency, formatDate } from '@/utils/format';
  import type { Order } from '@/api/http';
  import CustomerDialog from '@/components/CustomerDialog.vue';

  const { t } = useI18n();
  const { can } = useCan();

  const status = ref('');
  const table = useDataTable<Order, { status?: string }>({
    endpoint: '/api/orders/',
    queryKey: ['orders'],
    searchDebounce: 0,
    queryOptions: { retry: false },
  });
  watch(status, (value) => table.setFilters({ status: value || undefined }));

  const labels = computed(() => ({
    noResultsTitle: t('table.noResultsTitle'),
    noSearchResults: t('table.noSearchResults'),
    noFilterResults: t('table.noFilterResults'),
    previous: t('table.previous'),
    next: t('table.next'),
    rowsPerPage: t('table.rowsPerPage'),
    errorTitle: t('table.errorTitle'),
    errorDescription: t('table.errorDescription'),
    retry: t('table.retry'),
    firstPage: t('table.firstPage'),
    previousPage: t('table.previousPage'),
    nextPage: t('table.nextPage'),
    lastPage: t('table.lastPage'),
    // Kept as a template: the table fills in the number for each button.
    page: t('table.page', { page: '{page}' }),
  }));

  const columns = computed<ColumnDef<Order, unknown>[]>(() => [
    { accessorKey: 'id', header: t('orders.id') },
    { accessorKey: 'customer', header: t('orders.customer') },
    { accessorKey: 'status', header: t('orders.status'), cell: ({ row }) => t(`orders.${row.original.status}`) },
    { accessorKey: 'total', header: t('orders.total'), cell: ({ row }) => formatCurrency(row.original.total) },
    {
      accessorKey: 'createdAt',
      header: t('orders.created'),
      cell: ({ row }) => formatDate(row.original.createdAt, { mode: 'datetime' }),
    },
  ]);

  const statusOptions = computed(() =>
    ['', 'paid', 'pending', 'cancelled'].map((value) => ({
      value,
      label: value ? t(`orders.${value}`) : t('orders.all'),
    }))
  );

  const showDialog = ref(false);
</script>

<template>
  <section class="flex flex-col gap-4" data-test-id="orders-page">
    <div class="flex flex-wrap items-end gap-3">
      <Field.Text
        v-model="table.search.value"
        :label="t('orders.search')"
        test-id="orders-search"
        container-class="w-64"
      />
      <Field.Select
        v-model="status"
        :label="t('orders.status')"
        :options="statusOptions"
        option-label="label"
        option-value="value"
        test-id="orders-status"
        container-class="w-48"
      />
      <Button v-if="can('customers.create')" test-id="new-customer" @click="showDialog = true">{{ t('app.newCustomer') }}</Button>
    </div>

    <Table
      :columns="columns"
      :value="table.data.value"
      :pagination="table.pagination.value"
      :loading="table.tableState.value === 'loading'"
      :is-error="table.tableState.value === 'error'"
      :is-search-empty="table.isSearchEmpty.value"
      :is-filtered-empty="table.isFilteredEmpty.value"
      :error-action="() => table.refetch()"
      :labels="labels"
      @sort="table.sort"
      @page-change="table.goToPage"
      @next="table.goToNext"
      @prev="table.goToPrev"
      @limit-change="table.changeLimit"
    />

    <CustomerDialog v-model:open="showDialog" />
  </section>
</template>
