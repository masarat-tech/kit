import { InfiniteScrollTable } from '@/components';
import { useDataInfiniteScroll } from '@/hooks';
import { columns, type User } from './columns.react';

export default function Infinite() {
  const list = useDataInfiniteScroll<User>({ endpoint: '/users', queryKey: ['users', 'feed'], limit: 10 });

  return (
    <InfiniteScrollTable
      columns={columns}
      data={list.data}
      hasMore={list.hasMore}
      loading={list.isLoading}
      isFetchingNextPage={list.isFetchingNextPage}
      isError={list.isError}
      maxHeight="360px"
      className="w-full"
      onLoadMore={list.fetchNextPage}
      onSort={list.sort}
    />
  );
}
