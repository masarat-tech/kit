import { Table } from '@/components';
import { Field } from '@/components/form';
import { useDataTable } from '@/hooks';
import { info } from '@/utils/toast';
import { columns, type User } from './columns.react';

const statuses = [
  { label: 'Active', value: 'active' },
  { label: 'Invited', value: 'invited' },
  { label: 'Suspended', value: 'suspended' },
];

export default function Demo() {
  const table = useDataTable<User, { status?: string }>({ endpoint: '/users', queryKey: ['users', 'list'], limit: 5 });

  return (
    <div className="flex w-full flex-col gap-4">
      <div className="flex flex-wrap gap-3">
        <Field.Text value={table.search} onValueChange={(value) => table.setSearch(String(value ?? ''))} placeholder="Search users" icon="hugeicons--search-01" containerClass="w-64" testId="user-search" />
        <Field.Select
          value={table.filters.status}
          onValueChange={(status) => table.setFilters({ status })}
          options={statuses}
          optionLabel="label"
          optionValue="value"
          placeholder="Any status"
          showClear
          containerClass="w-48"
          testId="status-filter"
        />
      </div>
      <Table
        columns={columns}
        data={table.data}
        pagination={table.pagination}
        limitOptions={[5, 10, 20]}
        loading={table.isLoading}
        isError={table.isError}
        isSearchEmpty={table.isSearchEmpty}
        isFilteredEmpty={table.isFilteredEmpty}
        errorAction={table.refetch}
        clickable
        onSort={table.sort}
        onPageChange={table.goToPage}
        onLimitChange={table.changeLimit}
        onNext={table.goToNext}
        onPrev={table.goToPrev}
        onRowClick={(user) => info(`Open ${user.name}`)}
      />
    </div>
  );
}
