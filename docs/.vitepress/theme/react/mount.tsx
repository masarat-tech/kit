// Mounts a React example (or the toaster) inside a page. The site is Vue, so each example gets its own
// React root with what an app puts around its pages: the query client and a router.
import { Suspense, lazy, type ComponentType } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { MemoryRouter } from 'react-router';
import { QueryClientProvider } from '@tanstack/react-query';
import { createQueryClient } from '@/lib/queryClient';
import { Toaster } from '@/components/ui/sonner';

const queryClient = createQueryClient();

export type Loader = () => Promise<{ default: ComponentType }>;

export function mountExample(element: HTMLElement, load: Loader): Root {
  const Example = lazy(load);
  const root = createRoot(element);
  root.render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>
        <Suspense fallback={null}>
          <Example />
        </Suspense>
      </MemoryRouter>
    </QueryClientProvider>
  );
  return root;
}

export function mountToaster(element: HTMLElement): Root {
  const root = createRoot(element);
  root.render(<Toaster />);
  return root;
}
