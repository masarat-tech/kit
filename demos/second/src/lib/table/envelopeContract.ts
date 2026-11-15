import type { TableContract, TablePagination, TableParams, TableQueryState } from './types';

interface EnvelopeMeta {
  currentPage?: number;
  totalItems?: number;
  hasNextPage?: boolean;
  hasPreviousPage?: boolean;
  nextCursor?: string | null;
  previousCursor?: string | null;
  itemsPerPage?: number;
  limit?: number;
}

interface Envelope {
  data?: unknown;
  meta?: EnvelopeMeta | null;
}

export interface EnvelopeContractOptions {
  /** Send filters as `status=active` instead of `filters[status]=active`. */
  flatFilters?: boolean;
}

const isSendable = (value: unknown) => value !== undefined && value !== null && value !== '';

const NO_PAGINATION: TablePagination = {
  hasNext: false,
  hasPrev: false,
  nextCursor: null,
  prevCursor: null,
};

/**
 * Reduces the starter's `Meta` or `CursorMeta` to normalized pagination. A meta with
 * `nextCursor` or `previousCursor` is cursor-based; otherwise it is offset-based.
 */
export function normalizeEnvelopeMeta(meta: unknown): TablePagination | null {
  if (!meta || typeof meta !== 'object') return null;
  const m = meta as EnvelopeMeta;
  const kind = 'nextCursor' in m || 'previousCursor' in m ? 'cursor' : 'offset';

  return {
    hasNext: kind === 'cursor' ? (m.nextCursor ?? null) !== null : Boolean(m.hasNextPage),
    hasPrev: kind === 'cursor' ? (m.previousCursor ?? null) !== null : Boolean(m.hasPreviousPage),
    nextCursor: m.nextCursor ?? null,
    prevCursor: m.previousCursor ?? null,
    page: m.currentPage,
    total: m.totalItems,
    limit: m.limit ?? m.itemsPerPage,
    kind,
  };
}

/**
 * The starter's default contract: `{ data, meta }` responses, `filters[key]` params, `sortKey`
 * with `ASC` or `DESC`, and `page`, `cursor` and `limit` for pagination. It reads both offset
 * and cursor meta, so one contract serves either pagination type.
 */
export function createEnvelopeContract(options: EnvelopeContractOptions = {}): TableContract {
  const { flatFilters = false } = options;

  return {
    toParams(state: TableQueryState): TableParams {
      const params: TableParams = {
        search: state.search || undefined,
        limit: state.limit,
        sortKey: state.sortKey || undefined,
        order: state.order || undefined,
        ...(state.extra ?? {}),
      };

      Object.entries(state.filters).forEach(([key, value]) => {
        // Allow false and 0, but not null, undefined or an empty string
        if (!isSendable(value)) return;
        params[flatFilters ? key : `filters[${key}]`] = value;
      });

      if (state.paginationType === 'cursor') {
        if (state.cursor !== null) params.cursor = state.cursor;
      } else if (state.paginationType === 'offset') {
        params.page = state.page;
      }

      return params;
    },

    fromResponse<TItem>(raw: unknown, extractItems?: (payload: unknown) => unknown[]) {
      const envelope = (raw ?? {}) as Envelope;
      const payload = envelope.data;
      const meta = envelope.meta ?? null;
      const items =
        payload == null ? [] : extractItems ? extractItems(payload) : (payload as unknown[]);

      return {
        items: items as TItem[],
        pagination: normalizeEnvelopeMeta(meta) ?? NO_PAGINATION,
        meta,
        payload: payload ?? null,
      };
    },
  };
}
