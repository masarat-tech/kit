// A pretend backend for the previews, plugged in the way an app plugs in its own: a table fetcher
// (tables and infinite selects) and an uploader. It answers in the kit's default contract shape and
// waits a little, so loading states show.
import { configureTable, type TableParams } from '@masarat-tech/kit-core/lib/table';
import { configureUpload } from '@masarat-tech/kit-core/lib/upload';

const FIRST = ['Ann', 'Omar', 'Lina', 'Karim', 'Sara', 'Youssef', 'Mona', 'Adam', 'Nour', 'Hassan', 'Laila', 'Ziad'];
const LAST = ['Hassan', 'Adel', 'Farouk', 'Nabil', 'Saleh', 'Khalil', 'Mansour', 'Fathy'];
const ROLES = ['Admin', 'Editor', 'Viewer'];
const STATUSES = ['active', 'invited', 'suspended'];

export interface DemoUser {
  id: number;
  name: string;
  email: string;
  role: string;
  status: string;
  balance: number;
  createdAt: string;
}

export const users: DemoUser[] = Array.from({ length: 57 }, (_, i) => {
  const first = FIRST[i % FIRST.length];
  const last = LAST[(i * 5) % LAST.length];
  return {
    id: i + 1,
    name: `${first} ${last}`,
    email: `${first}.${last}${i}@example.com`.toLowerCase(),
    role: ROLES[(i * 7) % ROLES.length],
    status: STATUSES[(i * 11) % STATUSES.length],
    balance: Math.round(((i * 7919) % 100000) * 1.37) / 10,
    createdAt: new Date(Date.UTC(2026, 0, 1) + i * 3 * 86_400_000).toISOString(),
  };
});

const datasets: Record<string, Record<string, unknown>[]> = { '/users': users as unknown as Record<string, unknown>[] };
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function fetcher(endpoint: string, params: TableParams) {
  await wait(500);
  if (endpoint === '/fail') throw new Error('The server did not answer.');
  let rows = [...(datasets[endpoint] ?? [])];
  const search = String(params.search ?? '').toLowerCase();
  if (search) rows = rows.filter((row) => Object.values(row).some((value) => String(value).toLowerCase().includes(search)));
  for (const [key, value] of Object.entries(params)) {
    const field = /^filters\[(\w+)\]$/.exec(key)?.[1];
    if (field && value !== undefined && value !== '') rows = rows.filter((row) => String(row[field]) === String(value));
  }
  if (params.sortKey) {
    const key = String(params.sortKey);
    const direction = params.order === 'DESC' ? -1 : 1;
    rows.sort((a, b) => (a[key] > b[key] ? direction : a[key] < b[key] ? -direction : 0));
  }
  const limit = Number(params.limit ?? 10);
  const page = Number(params.page ?? 1);
  const totalPages = Math.max(1, Math.ceil(rows.length / limit));
  return {
    data: rows.slice((page - 1) * limit, page * limit),
    meta: { currentPage: page, itemsPerPage: limit, totalItems: rows.length, totalPages, hasNextPage: page < totalPages, hasPreviousPage: page > 1 },
  };
}

export function useDemoBackend() {
  configureTable({ fetcher });
  configureUpload({
    uploader: async ({ files }) => {
      await wait(800);
      return `media-${files.map((file) => file.name).join(',')}`;
    },
  });
}
