import { StatusBadge } from '@/components';
import { formatStatus } from '@masarat-tech/kit-core/utils/format';

// The API sends codes; map each to a variant once, and format the code for display.
const VARIANT = { PENDING_REVIEW: 'primary', APPROVED: 'success', REJECTED_BY_ADMIN: 'danger' } as const;
const orders = [
  { id: 1, status: 'PENDING_REVIEW' },
  { id: 2, status: 'APPROVED' },
  { id: 3, status: 'REJECTED_BY_ADMIN' },
] as const;

export default function FromApi() {
  return (
    <div className="flex flex-wrap gap-3">
      {orders.map((order) => (
        <StatusBadge key={order.id} variant={VARIANT[order.status]}>{formatStatus(order.status)}</StatusBadge>
      ))}
    </div>
  );
}
