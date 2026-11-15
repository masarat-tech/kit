import type { DataTableState } from './types';

export interface TableStatusInput {
  rowCount: number;
  isLoading: boolean;
  isError: boolean;
  hasSearch: boolean;
  hasFilters: boolean;
}

export interface TableStatus {
  state: DataTableState;
  /** No rows, and no search or filters are applied. */
  isEmpty: boolean;
  /** No rows, and a search is applied (without filters). */
  isSearchEmpty: boolean;
  /** No rows, and filters are applied (with or without a search). */
  isFilteredEmpty: boolean;
}

/** Derives the table's display state from facts about the query. Pure: no Vue, no fetching. */
export function deriveTableStatus(input: TableStatusInput): TableStatus {
  const { rowCount, isLoading, isError, hasSearch, hasFilters } = input;
  const settledEmpty = !isLoading && !isError && rowCount === 0;

  const state = ((): DataTableState => {
    if (isLoading) return 'loading';
    if (isError) return 'error';
    if (rowCount > 0) return 'success';
    if (hasFilters) return 'filtered-empty';
    if (hasSearch) return 'search-empty';
    return 'empty';
  })();

  return {
    state,
    isEmpty: settledEmpty && !hasSearch && !hasFilters,
    isSearchEmpty: settledEmpty && hasSearch && !hasFilters,
    isFilteredEmpty: settledEmpty && hasFilters,
  };
}
