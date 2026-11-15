# Permissions

The kit has **no permissions code**. Roles and permissions are different in every project (a list of actions per resource, a boolean per entity, flat strings), so they are application code.

What to do in your app:

1. Read the permissions from your auth response into your auth store.
2. Write one small function, such as `can('orders.create')`, that fits your shape.
3. Use it in route guards and templates. Hiding a button is not authorization: your backend enforces it.

The starter keeps its version in `config/permissions.ts` and `stores/permissions.ts`; the second demo project has its own flat-string `useCan.ts`. Neither is shipped by the kit.
