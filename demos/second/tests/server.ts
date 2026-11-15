import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import type { Order } from '@/api/http';

// A Django REST style backend: `?q=&per_page=&page=&status=&ordering=` and
// `{ count, next, previous, results }`. Validation errors are `{ field: ['message'] }`.

const STATUSES: Order['status'][] = ['paid', 'pending', 'cancelled'];
const NAMES = ['Ann', 'Omar', 'Layla', 'Chen', 'Sara'];

export const orders: Order[] = Array.from({ length: 25 }, (_, index) => ({
  id: index + 1,
  customer: `${NAMES[index % NAMES.length]} ${index + 1}`,
  status: STATUSES[index % STATUSES.length] ?? 'paid',
  total: 100 + index * 12.5,
  createdAt: `2024-03-${String((index % 28) + 1).padStart(2, '0')}T10:00:00Z`,
}));

export const requests: URL[] = [];
export const created: unknown[] = [];
export const uploads: { names: string[] }[] = [];

export const handlers = [
  http.get('http://localhost:8000/api/orders/', ({ request }) => {
    const url = new URL(request.url);
    requests.push(url);

    const q = url.searchParams.get('q')?.toLowerCase();
    const status = url.searchParams.get('status');
    const perPage = Number(url.searchParams.get('per_page') ?? 10);
    const page = Number(url.searchParams.get('page') ?? 1);
    const ordering = url.searchParams.get('ordering');

    let rows = orders.filter(
      (order) => (!q || order.customer.toLowerCase().includes(q)) && (!status || order.status === status)
    );
    if (ordering) {
      const key = ordering.replace('-', '') as keyof Order;
      const sign = ordering.startsWith('-') ? -1 : 1;
      rows = [...rows].sort((a, b) => (a[key] > b[key] ? sign : -sign));
    }

    const start = (page - 1) * perPage;
    const base = 'http://localhost:8000/api/orders/';
    return HttpResponse.json({
      count: rows.length,
      next: start + perPage < rows.length ? `${base}?page=${page + 1}` : null,
      previous: page > 1 ? `${base}?page=${page - 1}` : null,
      results: rows.slice(start, start + perPage),
    });
  }),

  http.post('http://localhost:8000/api/upload/', async ({ request }) => {
    const form = await request.formData();
    const files = form.getAll('file') as File[];
    uploads.push({ names: files.map((file) => file.name) });
    return HttpResponse.json({ url: `https://cdn.test/${files[0]?.name ?? 'file'}` }, { status: 201 });
  }),

  http.post('http://localhost:8000/api/customers/', async ({ request }) => {
    const body = (await request.json()) as { email: string };
    if (body.email === 'taken@example.com') {
      return HttpResponse.json({ email: ['A customer with this email already exists.'] }, { status: 400 });
    }
    created.push(body);
    return HttpResponse.json({ id: 1, ...body }, { status: 201 });
  }),
];

export const server = setupServer(...handlers);
