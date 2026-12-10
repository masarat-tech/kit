# CLI reference

```sh
pnpm dlx @masarat-tech/kit <command> [options]
```

`npx @masarat-tech/kit`, `yarn dlx @masarat-tech/kit` and `bunx @masarat-tech/kit` work the same. `kit <command> --help` prints the options of one command. Every command works on the current folder; `--to <dir>` points at another project.

| Command | What it does |
| --- | --- |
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
| `--src-dir <dir>` | all | Your source folder, if it is not `src`. |
| `--type <type>` | list | `component`, `composable` (Vue) or `hook` (React), `lib`, `util`, `tokens`, `types`, `constants`. |

## Files the kit writes

| File | What it is |
| --- | --- |
| `kit.lock.json` | What the kit copied, with a fingerprint per file, and which kit (Vue or React) the project uses. Commit it. |
| `src/**` | The pieces. Your code. |
| `eslint.config.ts`, `.prettierrc`, `.prettierignore` | From `init`, unless you had your own. |
| agent rules | From `init --agent`, see [AI agents](/docs/agents). |
