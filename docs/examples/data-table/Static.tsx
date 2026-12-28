import { Table } from '@/components';
import { columns, type User } from './columns.react';

// Rows you already have: no hook, no pagination.
const rows: User[] = [
  { id: 1, name: 'Ann Hassan', email: 'ann@example.com', role: 'Admin', status: 'active', balance: 1250, createdAt: '2026-01-04' },
  { id: 2, name: 'Omar Khalil', email: 'omar@example.com', role: 'Editor', status: 'invited', balance: 0, createdAt: '2026-02-11' },
  { id: 3, name: 'Lina Farouk', email: 'lina@example.com', role: 'Viewer', status: 'suspended', balance: 87.5, createdAt: '2026-03-20' },
];

export default function Static() {
  return (
    <div className="w-full">
      <Table columns={columns} data={rows} />
    </div>
  );
}
