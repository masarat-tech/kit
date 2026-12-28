---
title: Table
---

# Table

The table markup with the kit's styles: `Table`, `TableHeader`, `TableBody`, `TableRow`, `TableHead`, `TableCell`, `TableCaption`, `TableFooter` and `TableEmpty`. For data from an API, use the [data table](/components/data-table), which is drawn with these.

<Example name="table/Demo" />

## Installation

<Install item="ui/table" />

## Usage

<!--vue-->
```vue
<Table>
  <TableHeader>
    <TableRow><TableHead>Invoice</TableHead><TableHead class="text-end">Amount</TableHead></TableRow>
  </TableHeader>
  <TableBody>
    <TableRow v-for="invoice in invoices" :key="invoice.id">
      <TableCell>{{ invoice.id }}</TableCell>
      <TableCell class="text-end">{{ formatCurrency(invoice.amount) }}</TableCell>
    </TableRow>
  </TableBody>
</Table>
```
<!--/vue-->
<!--react-->
```tsx
<Table>
  <TableHeader>
    <TableRow><TableHead>Invoice</TableHead><TableHead className="text-end">Amount</TableHead></TableRow>
  </TableHeader>
  <TableBody>
    {invoices.map((invoice) => (
      <TableRow key={invoice.id}>
        <TableCell>{invoice.id}</TableCell>
        <TableCell className="text-end">{formatCurrency(invoice.amount)}</TableCell>
      </TableRow>
    ))}
  </TableBody>
</Table>
```
<!--/react-->

`Table` wraps the `<table>` in a box that scrolls sideways on small screens. Align numbers to the end with `text-end`, which mirrors in right-to-left layouts. `TableEmpty` is a row for a message when there are no rows; set its `[[vue:colspan|react:colSpan]]` to the number of columns. `[[vue:container-class|react:containerClass]]` styles the scrolling box, `[[vue:class|react:className]]` the `<table>`.
