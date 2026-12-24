---
title: API routes
---

# API routes

Name each backend URL once, with its method and placeholders, then build URLs by name with checked params. No more string concatenation.

## Installation

<Install item="utils/routeBuilder" />

## Usage

```ts
// src/lib/api/endpoints.ts
import { createRoutes } from '@masarat-tech/kit-core/utils/routeBuilder';

export const { route, endpoint } = createRoutes({
  'users.list': { uri: 'users/{team?}', method: 'GET' },
  'users.detail': { uri: 'users/{id}', method: 'GET' },
  'users.update': { uri: 'users/{id}', method: 'PATCH' },
});
```

```ts
route('users.detail', { id: 7 });                    // '/users/7'
route('users.detail', { id: 7, include: 'roles' });  // '/users/7?include=roles'
route('users.list');                                 // '/users'
route('users.list', { team: 'sales', page: 2 });     // '/users/sales?page=2'
endpoint('users.update', { id: 7 });                 // { url: '/users/7', method: 'PATCH' }
route('users.detail');                               // type error: id is required
```

`{id}` is required, `{id?}` optional; every other param goes to the query string (arrays repeat the key, `null` and `undefined` are left out). Values are URL-encoded.

`endpoint` is ready to spread into a request: `api.request({ ...endpoint('users.update', { id }), data })`. Pass `route(...)` as a table's `endpoint`.
