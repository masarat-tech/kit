// Headless table types. This folder must not import Vue, TanStack, Axios or any app code:
// it is the part of the table stack that survives swapping the HTTP client, the query
// library or the backend contract.

export type PaginationType = 'offset' | 'cursor' | 'none';

/** Query parameters sent to the backend. The key names belong to the active `TableContract`. */
export interface TableParams {
  page?: number;
  cursor?: string;
  limit?: number;
  search?: string;
  filters?: object;
  sortKey?: string;
  order?: 'ASC' | 'DESC';
  [key: string]: unknown;
}

/** Pagination facts every backend can be reduced to. */
export interface TablePagination {
  hasNext: boolean;
  hasPrev: boolean;
  nextCursor?: string | null;
  prevCursor?: string | null;
  /** Current page number, when the backend reports one. */
  page?: number;
  total?: number;
  /** Page size the backend used, when it reports one. */
  limit?: number;
  /** Which controls to show: numbered pages (default) or previous and next only. */
  kind?: 'offset' | 'cursor';
}

/** One response page, normalized by a `TableContract`. */
export interface TablePage<TItem = unknown> {
  items: TItem[];
  pagination: TablePagination;
  /** The backend's own pagination object, passed through untouched (used by `Table.vue`). */
  meta: unknown;
  /** The backend's own payload for the rows, before row extraction. */
  payload: unknown;
}

/** Everything a contract needs to build a request, resolved from the reactive table state. */
export interface TableQueryState {
  search?: string;
  limit: number;
  sortKey?: string;
  order?: 'ASC' | 'DESC';
  filters: Record<string, unknown>;
  page: number;
  cursor: string | null;
  paginationType: PaginationType;
  /** Extra params merged after the built-in ones (the `query` option). */
  extra?: object;
}

/** The API contract: how a table talks to one backend. Swap it to change param names or shape. */
export interface TableContract {
  toParams: (state: TableQueryState) => TableParams;
  fromResponse: <TItem = unknown>(
    raw: unknown,
    extractItems?: (payload: unknown) => unknown[]
  ) => TablePage<TItem>;
}

/** Transport: sends the request. Swap it to use Axios, ofetch, fetch or anything else. */
export type TableFetcher = (endpoint: string, params: TableParams) => Promise<unknown>;

export type DataTableState =
  | 'loading'
  | 'empty'
  | 'search-empty'
  | 'filtered-empty'
  | 'success'
  | 'error';
