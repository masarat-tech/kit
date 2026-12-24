<script setup lang="ts">
  import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
  import { formatCurrency } from '@masarat-tech/kit-core/utils/format';

  const invoices = [
    { id: 'INV-001', status: 'Paid', amount: 250 },
    { id: 'INV-002', status: 'Pending', amount: 150 },
    { id: 'INV-003', status: 'Unpaid', amount: 350 },
  ];
</script>

<template>
  <Table container-class="max-w-lg">
    <TableCaption>Your recent invoices</TableCaption>
    <TableHeader>
      <TableRow>
        <TableHead>Invoice</TableHead>
        <TableHead>Status</TableHead>
        <TableHead class="text-end">Amount</TableHead>
      </TableRow>
    </TableHeader>
    <TableBody>
      <TableRow v-for="invoice in invoices" :key="invoice.id">
        <TableCell class="font-medium">{{ invoice.id }}</TableCell>
        <TableCell>{{ invoice.status }}</TableCell>
        <TableCell class="text-end">{{ formatCurrency(invoice.amount, { currency: 'USD' }) }}</TableCell>
      </TableRow>
    </TableBody>
  </Table>
</template>
