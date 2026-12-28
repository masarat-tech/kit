---
title: Permissions
---

# Permissions

One plain function to check what the user may do: no store, no plugin, nothing to set up.

## Installation

<Install item="utils/permissions" />

## Usage

```ts
import { can } from '@masarat-tech/kit-core/utils/permissions';

can(user.permissions, 'users.create');                           // has it
can(user.permissions, ['users.edit', 'users.delete']);           // has any of them
can(user.permissions, ['users.edit', 'users.delete'], 'all');    // has every one
```

<!--vue-->
```vue
<Button v-if="can(auth.permissions, 'users.create')" test-id="new-user">New user</Button>
```
<!--/vue-->
<!--react-->
```tsx
{can(auth.permissions, 'users.create') && <Button testId="new-user">New user</Button>}
```
<!--/react-->

Permissions are `resource.action` strings. No permissions (signed out, not loaded yet) means no access.

## Your backend's shape

Turn what your API sends into that list once, where you keep the user:

```ts
['users.list', 'users.create']                       // use as it is
{ users: ['list', 'create'] }                        // Object.entries(p).flatMap(([r, actions]) => actions.map((a) => `${r}.${a}`))
[{ name: 'users.list' }, { name: 'users.create' }]   // p.map((x) => x.name)
```

Type the list as a union of names, and a misspelt permission fails type-check:

```ts
type Permission = 'users.list' | 'users.create' | 'users.delete';
const permissions: Permission[] = …;
can(permissions, 'users.creat'); // type error
```

Hiding a button is not authorization: guard the route too (a router guard that calls `can`), and the backend checks every request again.
