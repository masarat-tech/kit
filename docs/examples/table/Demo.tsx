import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { formatCurrency } from '@masarat-tech/kit-core/utils/format';

const invoices = [
  { id: 'INV-001', status: 'Paid', amount: 250 },
  { id: 'INV-002', status: 'Pending', amount: 150 },
  { id: 'INV-003', status: 'Unpaid', amount: 350 },
];

export default function Demo() {
  return (
    <Table containerClass="max-w-lg">
      <TableCaption>Your recent invoices</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>Invoice</TableHead>
          <TableHead>Status</TableHead>
          <TableHead className="text-end">Amount</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {invoices.map((invoice) => (
          <TableRow key={invoice.id}>
            <TableCell className="font-medium">{invoice.id}</TableCell>
            <TableCell>{invoice.status}</TableCell>
            <TableCell className="text-end">{formatCurrency(invoice.amount, { currency: 'USD' })}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
