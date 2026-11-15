import type { TableContract, TablePagination, TableParams, TableQueryState } from './types';

// A contract described as data. Most REST backends differ from each other only in the names of
// the query params and the paths of a few response fields, which this covers without code.
// For anything else, write a `TableContract` by hand (see `envelopeContract.ts`).

/** A dotted path into the response (`meta.total`), or several tried in order. */
export type ResponsePath = string | readonly string[];

/** A param name, or `false` to not send that param at all. */
type ParamName = string | false;

export interface ContractRequestMapping {
  page?: ParamName;
  limit?: ParamName;
  search?: ParamName;
  sortKey?: ParamName;
  order?: ParamName;
  cursor?: ParamName;
  /** `bracket` sends `filters[status]=x`, `flat` sends `status=x`, or write the param name yourself. */
  filters?: 'bracket' | 'flat' | ((key: string) => string);
  /** How the sort direction is written. Default `ASC` and `DESC`. */
  orderValues?: { asc: string; desc: string };
  /** Params that depend on the whole state, merged last (for example `ordering: '-name'`). */
  extra?: (state: TableQueryState) => Record<string, unknown>;
}

export interface ContractResponseMapping {
  /** The rows. Default `data`. */
  items?: ResponsePath;
  /** The backend's own pagination object, kept untouched as `meta`. Default `meta`. */
  meta?: ResponsePath;
  total?: ResponsePath;
  page?: ResponsePath;
  limit?: ResponsePath;
  totalPages?: ResponsePath;
  /** Any truthy value means there is a next page (a boolean, or a `next` url). */
  hasNext?: ResponsePath;
  hasPrev?: ResponsePath;
  nextCursor?: ResponsePath;
  prevCursor?: ResponsePath;
}

export interface ContractMapping {
  request?: ContractRequestMapping;
  response?: ContractResponseMapping;
}

const isSendable = (value: unknown) => value !== undefined && value !== null && value !== '';

function readPath(source: unknown, path: string): unknown {
  return path.split('.').reduce<unknown>((node, key) => {
    if (node === null || typeof node !== 'object') return undefined;
    return Reflect.get(node, key);
  }, source);
}

/** The first path that holds a value, or undefined when the path is not configured. */
function read(source: unknown, path: ResponsePath | undefined): unknown {
  if (path === undefined) return undefined;
  for (const candidate of typeof path === 'string' ? [path] : path) {
    const value = readPath(source, candidate);
    if (value !== undefined && value !== null) return value;
  }
  return undefined;
}

const asNumber = (value: unknown): number | undefined => {
  const parsed = typeof value === 'string' ? Number(value) : value;
  return typeof parsed === 'number' && Number.isFinite(parsed) ? parsed : undefined;
};

const asCursor = (value: unknown): string | null =>
  value === undefined || value === null ? null : String(value);

function readPagination(raw: unknown, response: ContractResponseMapping): TablePagination {
  const page = asNumber(read(raw, response.page));
  const limit = asNumber(read(raw, response.limit));
  const total = asNumber(read(raw, response.total));
  const totalPages = asNumber(read(raw, response.totalPages));
  const nextCursor = asCursor(read(raw, response.nextCursor));
  const prevCursor = asCursor(read(raw, response.prevCursor));
  const isCursor = response.nextCursor !== undefined || response.prevCursor !== undefined;

  // What the backend states wins; otherwise work it out from what it does report.
  const nextFlag = read(raw, response.hasNext);
  const prevFlag = read(raw, response.hasPrev);
  const hasNext =
    nextFlag !== undefined
      ? Boolean(nextFlag)
      : isCursor
        ? nextCursor !== null
        : page !== undefined && totalPages !== undefined
          ? page < totalPages
          : page !== undefined && limit !== undefined && total !== undefined
            ? page * limit < total
            : false;
  const hasPrev =
    prevFlag !== undefined ? Boolean(prevFlag) : isCursor ? prevCursor !== null : (page ?? 1) > 1;

  return {
    hasNext,
    hasPrev,
    nextCursor,
    prevCursor,
    page,
    total,
    limit,
    kind: isCursor ? 'cursor' : 'offset',
  };
}

const DEFAULT_NAMES = {
  page: 'page',
  limit: 'limit',
  search: 'search',
  sortKey: 'sortKey',
  order: 'order',
  cursor: 'cursor',
} as const;

function filterNamer(filters: ContractRequestMapping['filters']): (key: string) => string {
  if (typeof filters === 'function') return filters;
  return filters === 'flat' ? (key) => key : (key) => `filters[${key}]`;
}

function buildParams(state: TableQueryState, request: ContractRequestMapping): TableParams {
  const names = {
    page: request.page ?? DEFAULT_NAMES.page,
    limit: request.limit ?? DEFAULT_NAMES.limit,
    search: request.search ?? DEFAULT_NAMES.search,
    sortKey: request.sortKey ?? DEFAULT_NAMES.sortKey,
    order: request.order ?? DEFAULT_NAMES.order,
    cursor: request.cursor ?? DEFAULT_NAMES.cursor,
  };
  const orderValues = request.orderValues ?? { asc: 'ASC', desc: 'DESC' };
  const filterName = filterNamer(request.filters);
  const params: TableParams = {};
  const put = (name: ParamName, value: unknown) => {
    if (name !== false && value !== undefined) params[name] = value;
  };

  put(names.search, state.search || undefined);
  put(names.limit, state.limit);
  put(names.sortKey, state.sortKey || undefined);
  put(names.order, state.order ? orderValues[state.order === 'ASC' ? 'asc' : 'desc'] : undefined);
  Object.assign(params, state.extra ?? {});

  Object.entries(state.filters).forEach(([key, value]) => {
    // False and 0 are real filter values; null, undefined and '' are not.
    if (isSendable(value)) params[filterName(key)] = value;
  });

  if (state.paginationType === 'cursor') {
    if (state.cursor !== null) put(names.cursor, state.cursor);
  } else if (state.paginationType === 'offset') {
    put(names.page, state.page);
  }

  Object.assign(params, request.extra?.(state) ?? {});
  return params;
}

/** Builds a `TableContract` from a mapping of param names and response paths. */
export function createContract(mapping: ContractMapping = {}): TableContract {
  const request = mapping.request ?? {};
  const response = mapping.response ?? {};

  return {
    toParams: (state) => buildParams(state, request),

    fromResponse<TItem>(raw: unknown, extractItems?: (payload: unknown) => unknown[]) {
      const payload = read(raw, response.items ?? 'data');
      const rows = payload == null ? [] : extractItems ? extractItems(payload) : payload;

      return {
        items: (Array.isArray(rows) ? rows : []) as TItem[],
        pagination: readPagination(raw, response),
        meta: read(raw, response.meta ?? 'meta') ?? null,
        payload: payload ?? null,
      };
    },
  };
}
