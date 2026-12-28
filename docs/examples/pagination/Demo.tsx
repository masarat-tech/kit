import { useState } from 'react';
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationNext,
  PaginationPrevious,
} from '@/components';

export default function Demo() {
  const [page, setPage] = useState(4);

  return (
    <div className="flex flex-col items-center gap-2">
      <Pagination page={page} onPageChange={setPage} total={200} itemsPerPage={10} siblingCount={1} showEdges>
        <PaginationContent>
          {({ items }) => (
            <>
              <PaginationPrevious />
              {items.map((item, index) =>
                item.type === 'page' ? (
                  <PaginationItem key={index} value={item.value}>{item.value}</PaginationItem>
                ) : (
                  <PaginationEllipsis key={index} />
                )
              )}
              <PaginationNext />
            </>
          )}
        </PaginationContent>
      </Pagination>
      <p className="text-text-caption text-sm">Page {page} of 20</p>
    </div>
  );
}
