// The columns of the user examples: plain accessors, and cells rendered with kit components.
import { h } from 'vue';
import type { ColumnDef } from '@tanstack/vue-table';
import { StatusBadge } from '@/components';
import { formatCurrency, formatDate } from '@masarat-tech/kit-core/utils/format';

export interface User {
  id: number;
  name: string;
  email: string;
  role: string;
  status: 'active' | 'invited' | 'suspended';
  balance: number;
  createdAt: string;
}

const badge = { active: 'success', invited: 'primary', suspended: 'danger' } as const;

export const columns: ColumnDef<User, unknown>[] = [
  { accessorKey: 'name', header: 'Name' },
  { accessorKey: 'email', header: 'Email', enableSorting: false },
  { accessorKey: 'role', header: 'Role' },
  {
    accessorKey: 'status',
    header: 'Status',
    cell: ({ row }) => h(StatusBadge, { variant: badge[row.original.status] }, () => row.original.status),
  },
  {
    accessorKey: 'balance',
    header: 'Balance',
    meta: { align: 'right' },
    cell: ({ row }) => formatCurrency(row.original.balance, { currency: 'USD' }),
  },
  { accessorKey: 'createdAt', header: 'Joined', cell: ({ row }) => formatDate(row.original.createdAt) },
];
