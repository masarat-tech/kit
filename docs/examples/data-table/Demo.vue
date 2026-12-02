<script setup lang="ts">
  import { Table } from '@/components';
  import { Field } from '@/components/form';
  import { useDataTable } from '@/composables';
  import { info } from '@/utils/toast';
  import { columns, type User } from './columns';

  const statuses = [
    { label: 'Active', value: 'active' },
    { label: 'Invited', value: 'invited' },
    { label: 'Suspended', value: 'suspended' },
  ];
  const table = useDataTable<User, { status?: string }>({ endpoint: '/users', queryKey: ['users', 'list'], limit: 5 });
  const { search, filters, data, pagination, isLoading, isError, isSearchEmpty, isFilteredEmpty, refetch } = table;
</script>

<template>
  <div class="flex w-full flex-col gap-4">
    <div class="flex flex-wrap gap-3">
      <Field.Text v-model="search" placeholder="Search users" icon="hugeicons--search-01" container-class="w-64" test-id="user-search" />
      <Field.Select
        :model-value="filters.status"
        :options="statuses"
        option-label="label"
        option-value="value"
        placeholder="Any status"
        show-clear
        container-class="w-48"
        test-id="status-filter"
        @update:model-value="(status) => table.setFilters({ status })"
      />
    </div>
    <Table
      :columns="columns"
      :value="data"
      :pagination="pagination"
      :limit-options="[5, 10, 20]"
      :loading="isLoading"
      :is-error="isError"
      :is-search-empty="isSearchEmpty"
      :is-filtered-empty="isFilteredEmpty"
      :error-action="refetch"
      clickable
      @sort="table.sort"
      @page-change="table.goToPage"
      @limit-change="table.changeLimit"
      @next="table.goToNext"
      @prev="table.goToPrev"
      @row-click="(user) => info(`Open ${user.name}`)"
    />
  </div>
</template>
