# AI agents

AI coding agents write better code with your kit pieces when they know the pieces exist. `kit init --agent` writes the kit's rules in each agent's own format:

```sh
pnpm dlx @masarat-tech/kit init --agent claude,cursor,codex,copilot
```

| Agent | Rules | Skills |
| --- | --- | --- |
| Claude Code | `.claude/rules/kit/*.md` | `.claude/skills/` |
| Cursor | `.cursor/rules/kit-*.mdc` | `.agents/skills/` |
| Codex | `.agents/rules/kit/*.md`, listed in a marked block of `AGENTS.md` | `.agents/skills/` |
| GitHub Copilot | `.github/instructions/kit-*.instructions.md` | `.github/skills/` |

## What the rules say

- Reuse a kit piece before writing a new one.
- Forms: `Field.*` bound by `name`, rules from `@masarat-tech/kit-core/lib/yup`, server errors with `applyApiErrorToForm`.
- Tables: `useDataTable` with `Table`, the backend set once with `configureTable`.
- Styling: tokens and logical (RTL-safe) classes only.
- TypeScript, accessibility and security basics.

Each rule applies to the files it is about (forms to `[Vue: .vue | React: .tsx]` and schema files...), so agents read it when they need it.

## Rules come with the pieces

`init` writes the general rules. Adding a piece adds its rule: `kit add form/input-text` brings the forms rule, `kit add data-table` the tables rule. `kit remove` and `kit update` keep them in step, and like code files, a rule you edited is never replaced.

Your own text in `AGENTS.md` is never touched: the kit writes only between its `kit:start` and `kit:end` markers.

The `verify` skill tells the agent how to check its work: lint the changed files, type-check, run the nearest test, and, when the project has a `verify` script (`kit init` adds it), run `pnpm verify` before reporting the task done.

An agent can also look the kit up while it works, through the [MCP server](/docs/mcp).

Projects started with [`kit create`](/docs/start#b-from-an-architecture) already have these rules, set up by `kit init --agent` in the template.
