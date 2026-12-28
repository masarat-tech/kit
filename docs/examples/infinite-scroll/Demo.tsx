import { InfiniteScroll } from '@/components';
import { useDataInfiniteScroll } from '@/hooks';

interface User {
  id: number;
  name: string;
  email: string;
}

export default function Demo() {
  const { data, hasMore, isFetchingNextPage, fetchNextPage } = useDataInfiniteScroll<User>({
    endpoint: '/users',
    queryKey: ['users', 'cards'],
    limit: 8,
  });

  return (
    <InfiniteScroll hasMore={hasMore} loading={isFetchingNextPage} maxHeight="320px" className="w-full max-w-md rounded-lg border border-border-default" onLoadMore={fetchNextPage}>
      <ul className="divide-y divide-border-default">
        {data.map((user) => (
          <li key={user.id} className="px-4 py-3">
            <p className="font-medium">{user.name}</p>
            <p className="text-text-caption text-sm">{user.email}</p>
          </li>
        ))}
      </ul>
    </InfiniteScroll>
  );
}
