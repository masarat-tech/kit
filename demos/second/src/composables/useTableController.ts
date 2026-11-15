import { computed, toValue, type ComputedRef, type MaybeRefOrGetter, type Ref } from 'vue';
import { deriveTableStatus, type PaginationType, type TablePagination } from '@/lib/table';
import type { DataTableState } from './types';

/**
 * What the controller needs to know about the data. Any source can provide it: a query
 * library, a plain array, a store. The controller never imports the code that fetches.
 */
export interface TableSource<TItem = unknown> {
  items: MaybeRefOrGetter<TItem[]>;
  pagination: MaybeRefOrGetter<TablePagination | null | undefined>;
  isLoading: MaybeRefOrGetter<boolean>;
  isError: MaybeRefOrGetter<boolean>;
}

/** The slice of `useTableState` the controller reads and writes. */
export interface TableControllerState {
  hasSearch: Readonly<Ref<boolean>>;
  hasFilters: Readonly<Ref<boolean>>;
  page: Ref<number>;
  cursor: Ref<string | null>;
  itemsPerPage: Ref<number>;
}

export interface TableControllerReturn {
  isEmpty: ComputedRef<boolean>;
  isSearchEmpty: ComputedRef<boolean>;
  isFilteredEmpty: ComputedRef<boolean>;
  tableState: ComputedRef<DataTableState>;
  goToNext: () => void;
  goToPrev: () => void;
  goToPage: (page: number) => void;
  changeLimit: (limit: number) => void;
}

/**
 * Derived table state and navigation, with no knowledge of how rows are fetched.
 * `useDataTable` and `useDataInfiniteScroll` are thin bindings over this.
 */
export function useTableController<TItem>(
  source: TableSource<TItem>,
  state: TableControllerState,
  options: { paginationType?: PaginationType } = {}
): TableControllerReturn {
  const paginationType = options.paginationType ?? 'offset';

  const status = computed(() =>
    deriveTableStatus({
      rowCount: toValue(source.items).length,
      isLoading: toValue(source.isLoading),
      isError: toValue(source.isError),
      hasSearch: state.hasSearch.value,
      hasFilters: state.hasFilters.value,
    })
  );

  const goToNext = () => {
    const pagination = toValue(source.pagination);
    if (paginationType === 'cursor') {
      if (pagination?.nextCursor) state.cursor.value = pagination.nextCursor;
    } else if (pagination?.hasNext) {
      state.page.value += 1;
    }
  };

  const goToPrev = () => {
    const pagination = toValue(source.pagination);
    if (paginationType === 'cursor') {
      if (pagination?.prevCursor) state.cursor.value = pagination.prevCursor;
    } else if (pagination?.hasPrev && state.page.value > 1) {
      state.page.value -= 1;
    }
  };

  const goToPage = (newPage: number) => {
    if (paginationType === 'offset') state.page.value = newPage;
  };

  const changeLimit = (newLimit: number) => {
    state.itemsPerPage.value = newLimit;
  };

  return {
    isEmpty: computed(() => status.value.isEmpty),
    isSearchEmpty: computed(() => status.value.isSearchEmpty),
    isFilteredEmpty: computed(() => status.value.isFilteredEmpty),
    tableState: computed<DataTableState>(() => status.value.state),
    goToNext,
    goToPrev,
    goToPage,
    changeLimit,
  };
}
