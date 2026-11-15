# Phase 3, slice 2: API client, network state and the navigation port (`vue-starter-project`)

**Rule applied from this slice on (set by the project owner):** build only the general parts and the ones that must exist. Do not generalize every case. Where behavior varies by backend or project (status-code handling, token refresh, offline pages, redirect storage), the kit gives a hook or a plain editable file and does not try to anticipate each variation.

Result: the shared HTTP client is a plain `axios.create`, the starter's API behavior is one editable interceptors file, `useNetwork` is connection state only, and the router/store/client import cycle is gone.
Totals: 30 spec files, 288 tests. Type-check: 0 errors. Lint: 0 errors, 96 warnings (unchanged). `vite build` passes. Everything is uncommitted.

## What changed

| Before | After |
|---|---|
| `lib/api/client.ts` imported the auth store, the router, env, `useNetwork` and the device id, and held the 401, 403, 500, 419 and offline policy | `lib/api/client.ts` is `axios.create` with its defaults and imports env only |
| (first attempt this session: a `createApiClient` with eight status-specific handlers) | **Removed.** Too general: it assumed every backend reacts to status codes and has a refresh token |
| (none) | `lib/api/interceptors.ts` holds the starter's default behavior as plain Axios interceptors: headers, device id, bearer token, 401, 403, 500, 419 refresh, offline. `main.ts` calls `setupApiInterceptors(api)`. Edit it, replace it, or attach your own with `api.interceptors.request.use` and `api.interceptors.response.use` |
| `useNetwork` held `handleOffline`, `handleOnline`, `tryAgain`, `saveRedirectPath`, `clearRedirectPath`, `getRedirectPath`, with sessionStorage and the router | `useNetwork({ onOffline?, onOnline? })` returns `isOnline` and `initListeners`. It has no routes, no storage and no toast |
| (inside `useNetwork`) | `router/offline.ts` holds the starter's no-internet page flow: go to `paths.errors.noInternet` with `?redirect=<current page>`, and return to that page when online. `App.vue` passes it to `useNetwork`; `NoInternet.vue` and the router use it. Edit or delete it |
| `stores/auth.ts`, `useNetwork.ts`, `useAuthRedirect.ts` imported the router | `stores/auth.ts`, `useAuthRedirect.ts` and `router/offline.ts` call `getNavigation()` (`lib/navigation.ts`, about 30 lines). `router/index.ts` registers itself once |

## Behavior changes (deliberate)
- The offline flow no longer remembers the page in `sessionStorage`. The `?redirect=` query is the only carrier. Dropped: `saveRedirectPath`, `clearRedirectPath`, the fallback to storage, and the rule that excludes error pages from being remembered.
- `useNetwork()` no longer returns `handleOffline`, `handleOnline` or `tryAgain`. Import them from `@/router/offline`.
- Everything else (the 401, 403, 500, 419 and offline policy, including the known stale-token refresh gap and the `isAuthenticated` stub) behaves as before.

## Import cycles
- Before this slice: 13 non-component files in the cyclic group (`router`, guards, `stores/auth`, the client, `useNetwork`, `useAuthRedirect`, others).
- Now: none of those. Five files remain listed (`useFormMedia`, `useMultiStepForm`, `useUploadImage`, `utils/clipboard`, `utils/toast`), only because `utils/toast` imports the component barrel. That goes away with the notifier slice.

## Specs
| Spec | Tests | Notes |
|---|---:|---|
| `lib/api/client.spec.ts` | 15 | The default interceptors, each test on a fresh Axios instance (no shared refresh state): headers, bearer token, 401, 403, 500, other statuses, offline vs online, 419 (refresh and retry once, concurrent requests share one refresh, no token, stale token, no second retry). Also: the shared client sends plain requests until interceptors are attached, and `main.ts` attaches them |
| `router/offline.spec.ts` | 8 | The starter's offline flow, rewritten for the simplified behavior |
| `composables/useNetwork.spec.ts` | 5 | Connection state, callbacks, offline on mount, stops listening on unmount |
| `lib/navigation.spec.ts` | 4 | The navigation port |
| `router/index.spec.ts` | 3 | The router registers a working navigation |
| `stores/auth.spec.ts`, `composables/useAuthRedirect.spec.ts` | 5, 10 | Written before the change to pin behavior |

Deleted with the first attempt: the 22 `createApiClient` specs. Removed with the dropped behavior: the `useNetwork` specs for saved paths and error-page exclusion.
Mutation checks (broken temporarily, caught, restored): 403 sent to the wrong page; missing-token check; device id; offline fallback route; explicit offline target; listener removal on unmount; offline-on-mount; the `main.ts` wiring call.

## Left alone, and worth a decision
- `useAuthRedirect` (saves the post-login url in sessionStorage, ignores `/auth/` urls) has the same kind of convenience logic. I did not touch it. By the new rule it could shrink to `saveRedirectUrl` and `handleRedirect`.
- A project that forgets `setupApiInterceptors(api)` still makes requests but loses all of the behavior. One spec guards `main.ts` here; other starters need the same call.
- `getNavigation()` throws if no router registered itself. Deliberate: fail loudly.
- The Nuxt starter's forks of the client, `useNetwork`, `useAuthRedirect` and `stores/auth.ts` can become an interceptors file plus a `Navigation` built on `navigateTo`. Sync step, not done.
- Toast text in `router/offline.ts` is English (the notifier slice and the i18n pass fix hard-coded strings).

## Next slices (each limited to the general and must-exist parts)
1. **Notifier:** a small notifier port for `utils/toast.ts`. Removes the last cycle and the Icon and component coupling. No per-variant configuration beyond what the starter uses.
2. **`apiError`:** export `flattenErrors` as a pure function. Keep the Axios check where it is, with a note on how to swap it.
3. **Import-time work:** `defineEnv(schema, source)`, `createQueryClient({ keyScope })`, `setupYupLocale(t)`.
4. **Ambient types to exported generics:** `Meta`, `CursorMeta`, `ApiResponse` and the paginated responses.
5. **`useMultiStepForm`:** split under 300 lines; Yup stays the only validation library, with no adapter layer.
