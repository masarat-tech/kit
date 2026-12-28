import { InfiniteScroll } from '@/components';

// 10,000 rows, but only the ones in view (plus a few) are in the page.
const rows = Array.from({ length: 10_000 }, (_, i) => ({ id: i + 1, label: `Row ${i + 1}` }));

export default function Virtual() {
  return (
    <InfiniteScroll hasMore={false} loading={false} virtual items={rows} itemHeight={40} maxHeight="320px" className="w-full max-w-md rounded-lg border border-border-default">
      {({ items }) =>
        items.map((row) => (
          <div key={row.id} className="flex h-10 items-center border-b px-4 text-sm border-border-default">
            {row.label}
          </div>
        ))
      }
    </InfiniteScroll>
  );
}
