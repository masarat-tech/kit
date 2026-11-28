# Kit restructure log

What was done to the kit and the starter between 2026-11-26 and 2026-11-28, the commands that checked it, and what is still open. File lists at the end are generated from git.

## Where it is

| Repo | Branch | Base | Pushed |
| --- | --- | --- | --- |
| `kit/` | `restructure` (8 commits, with this log) | `main` | no |
| `kit/` | `archive/old-docs-demos` (1 commit: the 0.1 docs rewrite and tutorial demo, kept) | `main` | no |
| `vue-starter-project/` | `refactor/starter-simplification` (11 commits, one of them yours: `3c3a7f1`) | `main` | no |

Nothing is published. The next release is CLI `@masarat-tech/kit` 0.2.0 and `@masarat-tech/kit-core` 0.2.0 (0.1.1 was never published and is skipped).

## Steps

| Step | Kit | Starter | What changed |
| --- | --- | --- | --- |
| Starter rethink (15 points) | | `232a770` … `54e3652` | Fields take `name` and `v-model` together; tables read any pagination a backend sends; no setup for toasts, formatters, yup; `can()` instead of the permissions store; typed routes without Ziggy; clipboard that answers true/false; more formatters. |
| 1. Remove old material | `d8ff9cc` (archive), `bed5432` | | `docs/`, `demos/`, `planning/`, `KIT-REVIEW.md`, demo scripts deleted (1 GB → 42 MB). |
| 2. Every item installs alone | `23b0897` | `2c9d17e` | `lib/yup` owns its English messages; core drops navigation, mediaValue, toast and gains media, permissions; app paths follow the renames. |
| 3. CLI restructure | `065d42b` | `649d58d` | `init add update list info` + `build check`; `--to` defaults to the current folder; `update`; one-line descriptions; `routeBuilder` moved to `src/lib/` and joined core. |
| 4. ESLint and Prettier | `f065bbc` | | `kit init` writes the starter's own lint files and scripts (`--hooks`, `--no-lint`), never overwriting. |
| 5. Agent rules | `ef9a0a6` | `8b0e0f1` | `--agent claude,cursor,codex,copilot`; the starter's rules split into `kit/` (ships) and app rules; the lock tracks files outside `src/`. |
| 6–7. Docs | `eaee028` | | `cli/README.md`, generated `cli/CATALOG.md`, `core/README.md` with examples that run as a test. |
| 8. Quick start end to end | `3fbdd11` | | Run below; README and init fixed for what it found. |

## Commands that checked each step

All run from `kit/cli` unless a folder is named. Exit codes and counts are what they printed.

| Step | Command | Result |
| --- | --- | --- |
| before 1 | `node bin/kit.mjs build --check`; `node --test "test/*.test.mjs"` | 6 core problems, 1 app import; 47/50 tests |
| 1 | `node --test "test/*.test.mjs"` | 44/50: stale `registry.json` on `main`, not the deletion |
| 2 | `node bin/kit.mjs build --check` | 0 problems |
| 2 | `node --test "test/*.test.mjs"` | 50/50 |
| 2 | `node scripts/trial.mjs` | 105 items, 363 files; type-check: only the expected app-bound error |
| 2 | starter: `pnpm type-check`; `pnpm exec vitest --run` | OK; 67 files, 1910 tests |
| 2 | starter: changed one line of `locales/en/yup.json` on purpose | the new sync spec failed, as it should |
| 3 | `node bin/kit.mjs build`; `node bin/kit.mjs check` | 106 items; no problems |
| 3 | `cd ../core && pnpm build` | exit 0 |
| 3 | removed a description; added an import to `utils/device.ts` | `check` failed both times (exit 1) |
| 3 | `node --test "test/*.test.mjs"` | 50/50 (an `update` lock bug was caught by its test first and fixed) |
| 3 | `node scripts/trial.mjs`; `node scripts/pack-trial.mjs` | 106 items type-check; PACK TRIAL OK |
| 4 | fresh project, `kit add …`, `kit init --hooks`, then `eslint .`, `prettier --check` | 111 files linted, 0 warnings; only the template's `main.ts` unformatted |
| 4 | broke "keep yours" in `lib/lint.mjs` on purpose | 2 tests failed |
| 4 | `node scripts/pack-trial.mjs` | init from the tarball writes the 4 lint files |
| 5 | `node --test "test/*.test.mjs"` | 65/65; two mutations (overwrite, Copilot overview) each failed a test |
| 5 | `kit update --source <starter copy>` with one rule changed and one edited | changed rule reached 4 agents; edited one kept |
| 5 | `node scripts/pack-trial.mjs` | init --agent for 4 agents from the tarball |
| 6–7 | changed an expected output in `core/README.md`; changed a description without building | the docs test failed; `check` failed |
| 6–7 | `node --test "test/*.test.mjs"` | 69/69 |

### Step 8: the README quick start in a new Vite app

```sh
CI=1 pnpm create vite@latest my-app --template vue-ts --no-interactive
cd kit/cli && npm pack --pack-destination <scratch>      # the local 0.2.0, not the published 0.1.0
cd my-app && pnpm install && pnpm add -D ../masarat-tech-kit-0.2.0.tgz
pnpm exec kit add css/index form/input-text lib/yup data-table
pnpm exec kit init --agent claude
pnpm add <the line add printed>; pnpm add -D <the two lines add and init printed>; pnpm add @vee-validate/yup
# removed import './style.css' from src/main.ts, as init said; App.vue = the README example
pnpm build                     # exit 1: pnpm 11 waits for "approve-builds" (vue-demi)
pnpm approve-builds --all
pnpm build                     # vue-tsc -b && vite build: exit 0, 860 modules
pnpm lint                      # exit 0: 0 errors; warnings only in the Vite template and the first example (console.log)
pnpm exec prettier --check …   # kit files pass; flagged: template files and the first example
pnpm exec kit update           # "Everything is up to date."
```

Fixed from this run: the README example no longer uses `console.log` and is Prettier-formatted as written (rechecked: ESLint exit 0, Prettier no change, build exit 0); the README and `init` now tell about `pnpm approve-builds`. Not checked: the page in a browser.

## Found and corrected on the way

- The starter's security rule said the editor sanitizes HTML; it does not. No sanitizer exists in the kit.
- `useAuthRedirect` replays a URL the auth guard saved; it does not validate one (the rule said it did).
- Rules named `@/utils/formatter` and `formatText`, which do not exist; one testing rule line was broken.
- Only 20 of 105 items had a header comment fit for a description, so descriptions are hand-written in `cli/descriptions.mjs`.
- The README quick start first missed `lib/yup` and ran `init` before `add`.
- `bed5432` also committed `cli/pnpm-lock.yaml` (untracked, ignored only on the archive branch). Harmless; delete it if the CLI should have no lockfile.

## Open

- Hooks and subagents (`post-edit`, `guard-bash`, `fe-reviewer`, `test-writer`) are not shipped: they run starter-only checks and need the same kit/app split.
- An HTML sanitizer for rendering `Editor` output (needs your OK for a package).
- `lib/testIds` ships the starter's own app test ids with the components.
- Claude Code's `paths:` frontmatter has reports of not loading; worth one `/memory` check in a session.
- Push the three branches, merge, publish 0.2.0 (`npm publish` needs your browser or OTP).

## Files changed, by commit

### kit

#### `bed5432` Remove the 0.1 docs, demos and planning notes

488 files, by folder:

- `.gitignore (M)`: 1
- `cli/KIT-REVIEW.md (D)`: 1
- `cli/pnpm-lock.yaml (A)`: 1
- `cli/scripts (D)`: 2
- `demos/app (D)`: 218
- `demos/second (D)`: 208
- `docs/.gitignore (D)`: 1
- `docs/README.md (D)`: 1
- `docs/docs (D)`: 34
- `docs/package.json (D)`: 1
- `docs/pnpm-lock.yaml (D)`: 1
- `docs/pnpm-workspace.yaml (D)`: 1
- `docs/scripts (D)`: 1
- `planning/PHASE-0-REPORT.md (D)`: 1
- `planning/PHASE-1-DELTAS.md (D)`: 1
- `planning/PHASE-2-SAFETY-NET.md (D)`: 1
- `planning/PHASE-3-SLICE-1.md (D)`: 1
- `planning/PHASE-3-SLICE-2.md (D)`: 1
- `planning/PHASE-3-SLICE-3.md (D)`: 1
- `planning/PHASE-4-PLAN.md (D)`: 1
- `planning/PHASE-4-REPORT.md (D)`: 1
- `planning/PHASE-5-PACKAGING.md (D)`: 1
- `planning/README.md (D)`: 1
- `planning/STEP-1-COPY-VS-PACKAGE.md (D)`: 1
- `planning/build-manifest.mjs (D)`: 1
- `planning/classify-deltas.mjs (D)`: 1
- `planning/delta.csv (D)`: 1
- `planning/manifest.csv (D)`: 1
- `planning/summary.json (D)`: 1
- `planning/unique-to-others.json (D)`: 1

#### `23b0897` Follow the simplified starter: core items, app paths, registry

- M `cli/kit.config.mjs`
- M `cli/registry.json`

#### `065d42b` Restructure the CLI: user commands, maintainer commands, update, descriptions

- M `cli/bin/kit.mjs`
- A `cli/descriptions.mjs`
- M `cli/kit.config.mjs`
- M `cli/lib/buildRegistry.mjs`
- A `cli/lib/commands/maintain.mjs`
- A `cli/lib/commands/project.mjs`
- M `cli/lib/install.mjs`
- M `cli/lib/lock.mjs`
- A `cli/lib/maintain.mjs`
- D `cli/lib/review.mjs`
- A `cli/lib/update.mjs`
- M `cli/package.json`
- M `cli/registry.json`
- M `cli/test/kit.test.mjs`
- M `cli/test/prune.test.mjs`
- A `cli/test/update.test.mjs`
- M `core/package.json`

#### `f065bbc` kit init sets up ESLint, Prettier and, with --hooks, lint-staged

- M `cli/bin/kit.mjs`
- M `cli/kit.config.mjs`
- M `cli/lib/bundle.mjs`
- M `cli/lib/commands/project.mjs`
- A `cli/lib/lint.mjs`
- M `cli/lib/maintain.mjs`
- M `cli/registry.json`
- M `cli/scripts/pack-trial.mjs`
- A `cli/test/lint.test.mjs`

#### `ef9a0a6` kit init --agent: rules and skills for Claude Code, Cursor, Codex and Copilot

- M `cli/bin/kit.mjs`
- M `cli/kit.config.mjs`
- A `cli/lib/agents.mjs`
- M `cli/lib/bundle.mjs`
- M `cli/lib/commands/project.mjs`
- M `cli/lib/lint.mjs`
- M `cli/lib/lock.mjs`
- M `cli/lib/maintain.mjs`
- A `cli/lib/projectFiles.mjs`
- M `cli/registry.json`
- M `cli/scripts/pack-trial.mjs`
- A `cli/test/agents.test.mjs`

#### `eaee028` Docs: CLI README, generated CATALOG.md, core README with checked examples

- A `cli/CATALOG.md`
- M `cli/README.md`
- M `cli/lib/commands/maintain.mjs`
- A `cli/lib/docs.mjs`
- M `cli/lib/maintain.mjs`
- M `cli/package.json`
- A `cli/test/docs.test.mjs`
- M `core/README.md`

#### `3fbdd11` Quick start fixes from the end-to-end run

- M `cli/README.md`
- M `cli/lib/commands/project.mjs`

### vue-starter-project

#### `232a770` refactor(forms): one value per field, with name and v-model together

78 files, by folder:

- `src/components (A)`: 25
- `src/components (M)`: 52
- `src/components (R)`: 1

#### `bf4181f` refactor(table): any pagination a backend sends, no more meta

53 files, by folder:

- `src/components (A)`: 2
- `src/components (M)`: 3
- `src/composables (A)`: 9
- `src/composables (M)`: 4
- `src/lib (A)`: 9
- `src/lib (M)`: 1
- `src/modules (A)`: 1
- `src/modules (D)`: 1
- `src/modules (M)`: 21
- `src/modules (R)`: 1
- `tests/composableHarness.ts (A)`: 1

#### `4172461` refactor(setup): no setup needed for toasts, formatters and yup

58 files, by folder:

- `src/lib (A)`: 6
- `src/lib (D)`: 1
- `src/lib (M)`: 3
- `src/locales (A)`: 1
- `src/locales (M)`: 8
- `src/main.spec.ts (A)`: 1
- `src/main.ts (M)`: 1
- `src/modules (A)`: 2
- `src/modules (M)`: 6
- `src/utils (A)`: 24
- `src/utils (D)`: 3
- `src/utils (M)`: 1
- `tests/setup.ts (M)`: 1

#### `498c902` refactor: remove layers that did not earn their place

61 files, by folder:

- `src/App.vue (M)`: 1
- `src/assets (D)`: 4
- `src/assets (R)`: 4
- `src/components (A)`: 3
- `src/components (D)`: 2
- `src/components (M)`: 2
- `src/composables (A)`: 2
- `src/composables (D)`: 3
- `src/composables (M)`: 3
- `src/config (A)`: 2
- `src/config (M)`: 1
- `src/lib (A)`: 5
- `src/lib (D)`: 2
- `src/lib (M)`: 1
- `src/lib (R)`: 1
- `src/modules (M)`: 5
- `src/pages (M)`: 4
- `src/router (A)`: 3
- `src/router (M)`: 2
- `src/stores (A)`: 1
- `src/stores (D)`: 1
- `src/stores (M)`: 1
- `src/types (A)`: 2
- `src/types (D)`: 1
- `src/types (M)`: 2
- `src/utils (A)`: 3

#### `2a0176e` refactor(api): typed named routes without Ziggy; clipboard that never throws

- M `package.json`
- M `pnpm-lock.yaml`
- M `src/components/CopyText.vue`
- M `src/lib/api/endpoints.ts`
- A `src/lib/api/routeBuilder.spec.ts`
- A `src/lib/api/routeBuilder.ts`
- A `src/lib/api/upload.ts`
- M `src/modules/doc/documentation/api-structure/constants/constants.ts`
- M `src/modules/doc/documentation/api-structure/pages/index.vue`
- M `src/modules/doc/documentation/services/constants/constants.ts`
- A `src/utils/clipboard.spec.ts`
- M `src/utils/clipboard.ts`

#### `8fc6566` refactor: make the shared components and libs kit-ready

79 files, by folder:

- `src/components (A)`: 8
- `src/components (M)`: 35
- `src/composables (A)`: 3
- `src/composables (M)`: 3
- `src/constants (D)`: 1
- `src/css (M)`: 1
- `src/lib (A)`: 11
- `src/modules (A)`: 2
- `src/modules (M)`: 12
- `src/utils (A)`: 1
- `src/utils (M)`: 2

#### `54e3652` docs(agents): rules, skills and hooks follow the new starter

- M `.claude/agents/fe-reviewer.md`
- M `.claude/hooks/check-conventions.sh`
- M `.claude/rules/accessibility-and-ux.md`
- M `.claude/rules/api-contract.md`
- M `.claude/rules/data-fetching.md`
- M `.claude/rules/forms-and-validation.md`
- M `.claude/rules/permissions.md`
- M `.claude/rules/security.md`
- M `.claude/rules/state-management.md`
- M `.claude/rules/uploads.md`
- M `.claude/rules/vue-ui.md`
- M `.claude/skills/add-endpoint/SKILL.md`
- M `.claude/skills/new-feature/SKILL.md`
- M `.cursor/agents/fe-reviewer.md`
- M `.cursor/rules/data-fetching.mdc`
- M `.cursor/rules/permissions.mdc`
- M `AGENTS.md`
- M `REVIEW.md`

#### `3c3a7f1` refactor: inline theme constants and types into useDarkTheme composable

- M `src/composables/useDarkTheme.ts`
- D `src/constants/theme.ts`

#### `2c9d17e` refactor(yup): lib/yup owns its English messages

- M `src/lib/yup/messages.ts`
- M `src/locales/setup.spec.ts`

#### `649d58d` refactor(api): routeBuilder in its own lib file

- M `src/lib/api/endpoints.ts`
- R `src/lib/api/routeBuilder.spec.ts` → `src/lib/routeBuilder.spec.ts`
- R `src/lib/api/routeBuilder.ts` → `src/lib/routeBuilder.ts`
- M `src/modules/doc/documentation/api-structure/constants/constants.ts`

#### `8b0e0f1` docs(agents): kit rules apart from app rules

50 files, by folder:

- `.claude/agents (M)`: 1
- `.claude/rules (A)`: 12
- `.claude/rules (D)`: 3
- `.claude/rules (M)`: 7
- `.claude/skills (M)`: 2
- `.cursor/agents (M)`: 1
- `.cursor/rules (A)`: 12
- `.cursor/rules (D)`: 3
- `.cursor/rules (M)`: 7
- `AGENTS.md (M)`: 1
- `CLAUDE.md (M)`: 1

