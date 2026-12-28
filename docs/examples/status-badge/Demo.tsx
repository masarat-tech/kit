import { StatusBadge } from '@/components';

export default function Demo() {
  return (
    <div className="flex flex-wrap gap-3">
      <StatusBadge variant="default">Draft</StatusBadge>
      <StatusBadge variant="primary">In review</StatusBadge>
      <StatusBadge variant="success">Paid</StatusBadge>
      <StatusBadge variant="warning">Overdue</StatusBadge>
      <StatusBadge variant="danger">Cancelled</StatusBadge>
      <StatusBadge variant="default" color="bg-violet-100 text-violet-700">Custom</StatusBadge>
    </div>
  );
}
