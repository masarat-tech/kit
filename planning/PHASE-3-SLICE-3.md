# Phase 3, slice 3: the remaining seams, under the "general and must-exist only" rule (`vue-starter-project`)

Result: 36 spec files, 324 tests, all passing (was 30 and 288). Type-check: 0 errors. Lint: 0 errors, **94** warnings (was 96). `vite build` passes. Everything is uncommitted.
No non-component file is in an import cycle any more. The only cycles left are the roughly 79 component files that import siblings through the `@/components` barrel (the repo's own convention, harmless at runtime).

## What changed

| Area | Before | After |
|---|---|---|
| `useAuthRedirect` | 41 lines: `savedUrl`, `getRedirectUrl`, `clearRedirectUrl`, exported storage key, `/auth/` filter | ~25 lines: `saveRedirectUrl` and `handleRedirect` only. The url still survives a reload (session storage). Nothing outside the file used what was removed |
| Toasts | `utils/toast.ts` imported vue-sonner, a component and the Icon, and held the variant styling | `utils/toast.ts` is a port with no imports: `info`, `success`, `warn`, `error`, `notify` hand the message to the notifier registered with `setNotifier`. `utils/sonnerNotifier.ts` is the vue-sonner binding. `main.ts` registers it. Swap that one file to use any other library |
| `apiError` | `flattenErrors` private, and `vee-validate` imported for one type | `lib/errors/flattenErrors.ts` is exported and import-free. `utils/apiError.ts` (114 to 67 lines) keeps the Axios checks, with a note that they are the only Axios-specific code |
| Env | `config/env.ts` validated inline on import | `lib/defineEnv.ts`: `defineEnv(schema, source)` takes any source (`import.meta.env`, a Nuxt runtime config, a test object). `config/env.ts` is the app's schema plus one call |
| Query client | `lib/query-client.ts` imported i18n and built one client at import | `createQueryClient({ keyScope? })` for anything that needs its own client (per request on the server). The shared `queryClient` is built with `keyScope: () => locale`, so behavior is unchanged |
| Yup | `locale.ts` and `methods.ts` captured `i18n.global.t` at import | `setupYupLocale(t)` registers a translator (`lib/yup/translate.ts`); neither file imports i18n. `main.ts` passes `i18n.global.t` |
| Types | `ApiResponse`, `ApiErrorResponse`, `Meta`, `CursorMeta` and the paginated responses were ambient globals | Plain exports in `types/api.ts`; 16 files import what they use. `global.d.ts` keeps only `Prettify`, the `Image` interface and the table column meta |
| `useMultiStepForm` | 410 lines with `max-lines` disabled | 259 lines with no disable. Storage persistence moved to `composables/multiStepFormPersistence.ts` (166 lines). Yup stays the only validation library; no adapter layer was added |

## Specs
- New: `main.spec.ts` (guards the startup registrations: notifier, API interceptors, yup translator, all before mount), `lib/defineEnv.spec.ts`, `lib/errors/flattenErrors.spec.ts`, `lib/yup/translate.spec.ts`, `lib/yup/methods.spec.ts` (written before the yup change), `utils/sonnerNotifier.spec.ts`, plus `createQueryClient` cases in `lib/query-client.spec.ts`.
- Rewritten for the new shape: `utils/toast.spec.ts` (the port) and `composables/useAuthRedirect.spec.ts`. The detailed `flattenErrors` cases moved out of `utils/apiError.spec.ts`, which now covers only how an Axios error reaches it.
- Mutation checks (broken temporarily, caught, restored): sonner method and click action, the notifier port (message dropped, wrong variant), `main.ts` registrations, `flattenErrors` message skip, key scope in the query client, `stripUnknown` and `abortEarly` in `defineEnv`, the yup translator registration, the env call, session storage in the multi-step persistence, and the `useAuthRedirect` clear-after-use.
- Test-quality fixes this round: one test I wrote asserted nothing real and was deleted; a startup-wiring guard that the first mutation run showed was missing was added.

## Findings recorded
- `requiredMediaSchema` given `null` reports Yup's generic "cannot be null" message and never reaches "Image is required", because the schema is not nullable. Pinned in `methods.spec.ts`. Forms that can hold `null` should send `undefined`.
- The toast binding keeps English default titles ("Info", "Success", "Warning", "Error") and `router/offline.ts` has an English toast text. They are hard-coded strings that break the project's own rule; they belong to the i18n pass, not to this slice.
- Docs sample code in `modules/doc` still shows `Meta` and friends without an import, and does not mention `setNotifier`, `defineEnv`, `createQueryClient` or the interceptors file.

## Decisions I made under the rule (tell me if you disagree)
- Removed: the `/auth/` url filter and the exported storage key in `useAuthRedirect`.
- Kept as plain functions (not ports): `defineEnv` and `createQueryClient`, because the starter needs them in exactly one place each; they are still one call to swap.
- Not touched, because they are already small or are broad utilities rather than convenience flows: `useCan`, `useDialog`, `useDarkTheme`, `useVirtualScroll`, `useFormMedia` (213 lines, used by 5 files), `utils/formatter.ts` (312 lines, over the 300 limit; a pure split would fix it).

## Where Phase 3 stands against the plan
Done in `vue-starter-project`: table split (core, controller, bindings, contract and fetcher ports), API client and interceptors, minimal `useNetwork` with an editable offline flow, navigation port, notifier, `flattenErrors`, `defineEnv`, `createQueryClient`, translator-based yup, exported API types, `useMultiStepForm` split.

Not done yet:
1. **Sync to the other starters** (Nuxt, DDD, monorepo) using `SYNC-STARTER-CHANGES.md`. The monorepo should drop its zod env and its separate seam copies; Nuxt can supply a `Navigation` on `navigateTo` and its own interceptors file.
2. **Phase 4 (components and registry):** the 16 components coupled to app internals, `Table.vue` hard-coded English, physical Tailwind classes (RTL) in many files, and the registry format.
3. **Packaging (Phase 3's package move):** moving `lib/table`, `lib/errors`, `lib/navigation`, `lib/defineEnv` and the contracts into workspace packages. Deliberately deferred until the sync proves what is shared.
4. `utils/formatter.ts` split under 300 lines.
