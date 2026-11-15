import { QueryClient, hashKey } from '@tanstack/vue-query';

export interface QueryClientOptions {
  /**
   * Extra value mixed into every query's cache key, evaluated each time a key is hashed. Use it
   * for anything that changes the response without being in the key (the locale, a tenant id).
   * Leave it out for plain keys.
   */
  keyScope?: () => string | undefined;
}

/** Creates a query client with the app's defaults. Call it per request on the server (SSR). */
export function createQueryClient(options: QueryClientOptions = {}): QueryClient {
  const { keyScope } = options;

  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 1000 * 60, // 1 minute
        retry: 3,
        refetchOnWindowFocus: true,
        queryKeyHashFn: (queryKey) => hashKey(keyScope ? [keyScope(), ...queryKey] : queryKey),
      },
    },
  });
}
