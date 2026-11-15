import type { CursorMeta, Meta } from '@/types/api';
import { keepPreviousData, useQuery } from '@tanstack/vue-query';
import { computed } from 'vue';
import { resolveTableContract, resolveTableFetcher } from '@/lib/table';
import { useTableController } from './useTableController';
import { useTableState } from './useTableState';
import type { UseTableOptions, UseDataTableReturn } from './types';

/**
 * TanStack Query binding for a paginated table. The transport (`fetcher`) and the API
 * contract (`contract`) come from `configureTable` (set once at startup) unless this call passes
 * its own. State and navigation live in `useTableController`.
 */
export function useDataTable<TData = unknown, TFilters extends object = object, TError = Error>(
  options: UseTableOptions<TFilters>
): UseDataTableReturn<TData, TFilters, TError> {
  const contract = resolveTableContract(options.contract);
  const fetcher = resolveTableFetcher(options.fetcher);
  const state = useTableState<TFilters>({ ...options, contract });

  const dynamicQueryKey = computed(() => [...options.queryKey, state.baseParams.value]);

  const { data: rawResponse, ...query } = useQuery<unknown, TError>({
    queryKey: dynamicQueryKey,
    queryFn: () => fetcher(options.endpoint, state.baseParams.value),
    staleTime: 0,
    placeholderData: keepPreviousData,
    ...(options.queryOptions ?? {}),
  });

  const page = computed(() =>
    rawResponse.value == null
      ? null
      : contract.fromResponse<TData>(rawResponse.value, options.extractData)
  );

  const data = computed<TData[]>(() => page.value?.items ?? []);
  const meta = computed(() => (page.value?.meta as Meta | CursorMeta | null) ?? null);
  const pagination = computed(() => page.value?.pagination ?? null);
  const extraData = computed(() => page.value?.payload ?? null);

  const controller = useTableController(
    {
      items: data,
      pagination: () => page.value?.pagination,
      isLoading: query.isLoading,
      isError: query.isError,
    },
    state,
    { paginationType: options.paginationType }
  );

  return {
    ...state,
    ...controller,
    dynamicQueryKey,
    data,
    meta,
    pagination,
    extraData,
    ...query,
  };
}
