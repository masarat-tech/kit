import { useUiStore } from '@/stores/ui';

type Operator = 'or' | 'and';

/**
 * `can('customers.create')`, reactive: it follows the permissions the user has right now.
 * Permissions are app code. This backend sends a flat list of `resource.action` strings, and `*`
 * marks an administrator.
 */
export function useCan() {
  const ui = useUiStore();

  const can = (permissions: string | string[], operator: Operator = 'or'): boolean => {
    const list = typeof permissions === 'string' ? [permissions] : permissions;
    if (list.length === 0 || ui.granted.includes('*')) return true;

    const allowed = (permission: string) => ui.granted.includes(permission);
    return operator === 'and' ? list.every(allowed) : list.some(allowed);
  };

  return { can };
}
