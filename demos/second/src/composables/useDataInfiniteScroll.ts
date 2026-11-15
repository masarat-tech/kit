import type { CursorMeta, Meta } from '@/types/api';
import { computed, toValue } from 'vue';
import { keepPreviousData, useInfiniteQuery } from '@tanstack/vue-query';
import { resolveTableContract, resolveTableFetcher } from '@/lib/table';
import { useTableController } from './useTableController';
import { useTableState } from './useTableState';
import type { UseDataInfiniteScrollOptions, UseDataInfiniteScrollReturn } from './types';

/**
 * TanStack Query binding for an infinite list. Same injectable `fetcher` and `contract` as
 * `useDataTable`; derived state comes from `useTableController`.
 */
// eslint-disable-next-line max-lines-per-function
export function useDataInfiniteScroll<
  TData = unknown,
  TFilters extends object = object,
  TError = Error,
>(
  options: UseDataInfiniteScrollOptions<TFilters>
): UseDataInfiniteScrollReturn<TData, TFilters, TError> {
  const contract = resolveTableContract(options.contract);
  const fetcher = resolveTableFetcher(options.fetcher);
  const state = useTableState<TFilters>({ ...options, contract });
  const paginationType = options.paginationType ?? 'offset';

  const dynamicQueryKey = computed(() => [
    ...toValue(options.queryKey),
    'infinite',
    state.baseParams.value,
  ]);

  const {
    data: rawPages,
    fetchNextPage,
    hasNextPage,
    ...query
  } = useInfiniteQuery<unknown, TError>({
    queryKey: dynamicQueryKey,
    queryFn: ({ pageParam }) =>
      fetcher(
        toValue(options.endpoint),
        state.buildParams(
          paginationType === 'cursor'
            ? { cursor: (pageParam as string | null) ?? null }
            : { page: pageParam as number }
        )
      ),
    getNextPageParam: (lastPage) => {
      const { hasNext, nextCursor, page } = contract.fromResponse(lastPage).pagination;
      if (paginationType === 'cursor') return nextCursor ?? undefined;
      return hasNext && page !== undefined ? page + 1 : undefined;
    },
    initialPageParam: (paginationType === 'cursor' ? null : 1) as string | null | number,
    placeholderData: keepPreviousData,
    staleTime: 0,
    ...(options.queryOptions ?? {}),
  });

  const pages = computed(
    () =>
      rawPages.value?.pages.map((p) => contract.fromResponse<TData>(p, options.extractData)) ?? []
  );

  const data = computed<TData[]>(() => pages.value.flatMap((p) => p.items));
  const meta = computed(() => (pages.value.at(0)?.meta as Meta | CursorMeta | null) ?? undefined);
  const pagination = computed(() => pages.value.at(-1)?.pagination ?? null);
  const extraData = computed(() => pages.value.at(0)?.payload ?? null);

  const { isEmpty, isSearchEmpty, isFilteredEmpty, tableState, changeLimit } = useTableController(
    {
      items: data,
      pagination: () => pages.value.at(-1)?.pagination,
      isLoading: query.isLoading,
      isError: query.isError,
    },
    state,
    { paginationType }
  );

  return {
    ...state,
    data,
    meta,
    pagination,
    isEmpty,
    isSearchEmpty,
    isFilteredEmpty,
    tableState,
    dynamicQueryKey,
    fetchNextPage,
    hasMore: hasNextPage,
    extraData,
    changeLimit,
    ...query,
  };
}
