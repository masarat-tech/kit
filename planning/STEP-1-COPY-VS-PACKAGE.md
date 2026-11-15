# Step 1: which kit files are CLI copies, which become an npm package

Written for the owner of the kit, as a decision to take. Nothing here is built yet.

## The question
Today every item is a copy (`kit add`). A copy can be edited; a fix has to be carried into each project by hand. A package cannot be edited, but a fix ships with a version bump. Which items should be which, now that both demo projects (the starter and `kit-demo-2`) used the kit?

## What the two projects showed
- Both projects **configured** the logic and never edited it: `configureTable`, `configureUpload`, `setFormatDefaults`, `setApiErrorReader`, `setupYupLocale`, `setNotifier`. Every kit file in both projects is byte-identical to the source.
- What they did write themselves was small and project-specific: the backend contract and fetcher, the error reader, the uploader, the permission check, the i18n texts.
- The logic is **about 3,400 lines in 36 items**; the copy side (components, tokens) is about 13,700 lines in 72 items. Only a fifth of the kit is logic.
- 19 of the 36 logic items import no framework at all. Those are the part a React or Next kit could share later.

## Criteria
A logic item goes to a package when all of these hold; otherwise it stays a copy.
1. No design or markup (nothing a project restyles).
2. The project configures it instead of editing it (a `configureX` port exists, or it is pure).
3. It imports no project-owned file (`types/api`, `types/media`, `lib/test-ids`, `components/*`).
4. A bug fix should reach every project.
5. For the long-term goal: it needs no framework, so React and Next can use the same package.

## The split, item by item

| Kind | Items | Lines |
|---|---|---:|
| **Package `core` (framework-free)** | `lib/table`, `lib/upload`, `lib/labels`, `lib/errors`, `lib/navigation`, `lib/defineEnv`, `utils/toast`, `utils/clipboard`, `utils/openExternalLink`, `utils/extractUrlDetails`, `utils/countries`, `lib/yup` | 1,093 |
| **Package after decoupling** (framework-free but import a project-owned type today) | `utils/apiError` (`ApiErrorResponse`), `composables/mediaValue` (`MediaValue`), `utils/format` (uses Vue's `shallowReactive` for its defaults) | 906 |
| **Copy, Vue bindings** (they bind the project's chosen libraries: Vue, vue-query, vueuse, vee-validate, vue-sonner) | `useDataTable`, `useDataInfiniteScroll`, `useTableState`, `useTableController`, `useUploadImage`, `useFormMedia`, `useMultiStepForm` (+ persistence), `useDarkTheme`, `useDialog`, `useNetwork`, `useVirtualScroll`, `lib/query-client`, `utils/device`, `utils/sonnerNotifier`, `composables/types` | about 1,200 |
| **Copy, project-owned** (each project edits or owns them) | `lib/test-ids`, `types/api`, `types/media`, `constants/theme`, `utils/index` (`cn`, 5 lines), `lib/api` and the starter's uploader (templates) | about 260 |
| **Copy, design** | all components (`ui/*`, `form/*`, `data-table`, `placeholders`, ...), `css/*` tokens | 13,700 |
| **Never shipped** | stores, router, `config/*`, locales, interceptors, endpoints, permissions store, docs module, error pages | - |

Why the "Vue bindings" stay copies: they import vue-query, vue-sonner and the project's own `types/api`, so a package would need peer dependencies on all of them and would fight a project that picked another query library. For React the same role is a separate set of bindings, not a shared one.

## What packaging costs
- **Import changes.** The copy side imports a few logic items: `lib/labels` (10 components), `utils/toast` (3), `composables/mediaValue` (3), `utils/format` (2), `lib/table` (1). About 16 component files would import `@kit/core` instead of `@/lib/...`. The starter itself would import the package too, so it stays the single source of truth. `kit add` already prints the packages a project needs, so it would print `@kit/core@<tested version>` like any other.
- **Small helpers stay copies on purpose.** `cn` is used by 50 items, and packaging 5 lines would force a change in every one of them.
- **Decoupling first.** Four logic items import project-owned types today. They must stop (take the type as a generic or move the type into the package) before they can be packaged.
- **Release process.** A package needs a build, a version, a changelog, and a place to publish. A breaking change then reaches every project that upgrades, which is the point and also the risk.
- **Tooling decision (needs your approval):** the build tool and the publishing target. The smallest build needs no new dependency (`tsc` is already there). A registry is a team decision: private npm, GitHub Packages, or a git/workspace dependency with no registry at all.

## Options
- **A. Everything stays a copy.** Works today and is proven twice. A fix to the table contract or the formatters has to be carried into every project; fine for two or three projects, costly for ten.
- **B. A small `core` package, everything else a copy (recommended).** Package only the framework-free, configure-don't-edit logic (about 1,100 lines now, about 2,000 after decoupling). It is the part React and Next can share, so it is where a package pays off first, and it is small enough to reverse if the process proves too heavy.
- **C. `core` plus a `vue` package for the bindings.** Fixes reach everything, but the bindings depend on libraries each project chooses, so projects would be tied to the kit's choices. Not recommended now.

## Recommended plan
1. **Decouple** the four items (`apiError`, `mediaValue`, `format`, plus the `types/media` import in `lib/yup`). Small, safe, and useful even if nothing is packaged.
2. **Pilot a `core` package in place:** a `kit-core` folder built with `tsc` (ESM plus type declarations, subpath exports), consumed by the starter and `kit-demo-2` through a `file:` link, so no registry is needed to prove it. Success means both projects pass their tests and build with the package and nothing else changed.
3. **Only then** decide the publishing target and whether to move more.

## Decisions needed from you
1. Option B as the direction, or A or C?
2. The pilot as described (a local `file:` link, no new dependency, no registry yet)?
3. When the time comes: private npm, GitHub Packages, or git/workspace dependency?

## Pilot result (option B)

Name: `@starter-kit/core` (one value in `kit.config.mjs`, `core.package`).

- Decoupled: `utils/apiError` (own `ApiErrorBody`), `lib/yup` (structural media type), `composables/mediaValue` (owns the `MediaValue` types; `types/media` re-exports them), `utils/format` (`configureFormatReactivity(shallowReactive)` replaces the Vue import), `utils/toast` (no `import.meta.env`).
- `kit build` now records `core` in the registry and fails `--check` when a core item needs a non-core item, app code or a framework package.
- `kit core --out ../kit-core` writes the package sources (imports rewritten to relative `.js` paths), `package.json` (exports per item, peers from the tested versions) and `tsconfig.json`; `pnpm build` there runs tsc.
- `kit add` in a project that depends on the package skips the core items and rewrites `@/lib/table` and relative imports of core items in the copies to `@starter-kit/core/lib/table`. A project without the package gets plain copies as before.
- Proof: `scripts/demo2-setup.sh` with `CORE=1` builds the second project from scratch with the package linked by `file:`: type-check, 14 tests and `vite build` pass; its `src/lib` holds only `query-client` and `test-ids`.
- Not decided: publishing target (private npm, GitHub Packages, git/workspace dependency), and how a project already holding copies switches to the package.
