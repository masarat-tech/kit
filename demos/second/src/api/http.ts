import { ofetch, FetchError } from 'ofetch';
import { createContract, type TableFetcher } from '@/lib/table';
import type { FileUploader } from '@/lib/upload';
import type { ApiErrorReader } from '@/utils/apiError';

// Everything that makes this project's backend different from the starter's lives in this file:
// the HTTP client (ofetch, not Axios), the table contract (a Django REST page) and the error shape.

const baseURL = import.meta.env.VITE_API_URL ?? 'http://localhost:8000';

export const http = ofetch.create({ baseURL });

/** How a table sends its request: ofetch with the contract's params as the query string. */
export const tableFetcher: TableFetcher = (endpoint, params) => http(endpoint, { query: params });

/** `?q=&per_page=&page=&ordering=-name` and `{ count, next, previous, results }`. */
export const tableContract = createContract({
  request: {
    search: 'q',
    limit: 'per_page',
    filters: 'flat',
    sortKey: false,
    order: false,
    extra: (state) =>
      state.sortKey ? { ordering: state.order === 'DESC' ? `-${state.sortKey}` : state.sortKey } : {},
  },
  response: { items: 'results', total: 'count', hasNext: 'next', hasPrev: 'previous' },
});

/**
 * Django REST reports validation errors as `{ field: ['message'] }` and other failures as
 * `{ detail }`. This turns both into the shape `apiError` and the forms understand.
 */
export const drfErrorReader: ApiErrorReader = (err) => {
  if (!(err instanceof FetchError)) return undefined;
  const { detail, ...fields } = (err.data ?? {}) as Record<string, unknown>;

  return {
    body: {
      statusCode: err.statusCode ?? 0,
      message: typeof detail === 'string' ? detail : 'Please fix the highlighted fields.',
      errors: fields as Record<string, string[]>,
    },
  };
};

export interface Order {
  id: number;
  customer: string;
  status: 'paid' | 'pending' | 'cancelled';
  total: number;
  createdAt: string;
}

export interface NewCustomer {
  name: string;
  email: string;
  phone?: string;
  plan?: string;
}

/** Uploads go to one ordinary endpoint: multipart in, `{ url }` out. The project writes this. */
export const uploader: FileUploader = async ({ files }) => {
  const body = new FormData();
  files.forEach((file) => body.append('file', file));

  const response = await http<{ url: string }>('/api/upload/', { method: 'POST', body });
  return response.url;
};

export const createCustomer = (customer: NewCustomer) =>
  http('/api/customers/', { method: 'POST', body: customer });
