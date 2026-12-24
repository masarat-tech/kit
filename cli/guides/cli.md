# CLI reference

```sh
pnpm dlx @masarat-tech/kit <command> [options]
```

`npx @masarat-tech/kit`, `yarn dlx @masarat-tech/kit` and `bunx @masarat-tech/kit` work the same. `kit <command> --help` prints the options of one command. Every command works on the current folder; `--to <dir>` points at another project. `create` and `templates` need no project, and `app` needs a monorepo.

| Command | What it does |
| --- | --- |
| `create <folder>` | Starts a new project from an architecture: `--arch standard\|domain-driven\|monorepo\|nuxt\|next`. See [Start a project](/docs/start). |
| `templates` | Lists the architectures `create` can start from. |
| `app add\|remove\|list` | Adds an app to a monorepo, removes one, or lists them. Runs inside a monorepo. |
| `init` | Prepares the project: alias, Tailwind, tsconfig paths, the stylesheet, ESLint and Prettier, agent rules. Never overwrites. |
| `add <piece...>` | Copies the pieces and what they need, and installs their packages. |
| `update` | Brings installed pieces to this kit version. Replaces what you did not edit, keeps what you did. |
| `diff [piece...]` | Shows what `update` would change. With a piece, prints the changes. |
| `remove <piece...>` | Deletes a piece's files you did not edit, and its exports. |
| `list [--type component]` | Every piece, with what it is for. |
| `info <piece>` | One piece: files, packages, what it brings. |
| `mcp` | Runs the kit as an MCP server for AI assistants, see [MCP server](/docs/mcp). |

## Options

| Option | Commands | What it does |
| --- | --- | --- |
| `--to <dir>` | all | The project folder (default: the current one). |
| `--framework <name>` | all | `vue` or `react`. Needed only when the project does not say: no `react` or `vue` in `package.json`, and no `kit.lock.json` yet. |
| `--dry-run` | add, update, remove | Shows what would happen, changes nothing. |
| `--no-install` | add, init, update | Prints the install commands instead of running them. |
| `--overwrite` | add | Replaces files that differ from the kit. |
| `--agent <names>` | init | `claude`, `cursor`, `codex`, `copilot`, comma-separated. |
| `--hooks` | init | Adds git hooks (husky): `pre-commit` lints the staged files, type-checks and scans for secrets; `pre-push` runs `pnpm verify` and the tests. |
| `--no-lint` | init | Skips ESLint and Prettier. |
| `--arch <name>` | create | `standard`, `domain-driven`, `monorepo`, `nuxt` or `next`. For `app add`: `base`, `domain-driven` or `website`. |
| `--ref <tag>` | create, app add | The tag or branch of the examples repo to download (default: the tag of your kit version, else `main`). |
| `--source <dir>` | create, app add | A local checkout of the examples repo instead of GitHub (also `KIT_TEMPLATES_DIR`). |
| `--port <n>` | app add | The dev port of the new app (default: the first free one from 3000). |
| `--no-git` | create | Skips `git init`. |
| `--layout <name>` | init, add | `standard`, `domain-driven` or `monorepo-ui`: where the files go. See [Architectures](/docs/architectures#layouts). |
| `--src-dir <dir>` | all | Your source folder, if it is not `src`. |
| `--type <type>` | list | `component`, `composable` (Vue) or `hook` (React), `lib`, `util`, `tokens`, `types`, `constants`. |

## Files the kit writes

| File | What it is |
| --- | --- |
| `kit.lock.json` | What the kit copied, with a fingerprint per file, which kit (Vue or React) the project uses and its layout. Commit it. |
| `src/**` | The pieces. Your code. |
| `eslint.config.ts`, `.prettierrc`, `.prettierignore` | From `init`, unless you had your own. |
| agent rules | From `init --agent`, see [AI agents](/docs/agents). |
