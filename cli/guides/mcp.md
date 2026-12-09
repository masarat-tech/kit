# MCP server

`kit mcp` runs the kit as a [Model Context Protocol](https://modelcontextprotocol.io) server. An AI assistant connected to it looks up the real items, their source and the rules instead of guessing, and uses what the kit already has. It is read-only: it never changes your project (adding is still `kit add`).

## Connect it

It talks over stdio, so the assistant starts it. Run it in your project folder: the server reads the framework from `package.json` or `kit.lock.json`.

::: code-group

```sh [Claude Code]
claude mcp add masarat-kit -- npx -y @masarat-tech/kit mcp
```

```json [Cursor (.cursor/mcp.json)]
{
  "mcpServers": {
    "masarat-kit": { "command": "npx", "args": ["-y", "@masarat-tech/kit", "mcp"] }
  }
}
```

```json [VS Code (.vscode/mcp.json)]
{
  "servers": {
    "masarat-kit": { "command": "npx", "args": ["-y", "@masarat-tech/kit", "mcp"] }
  }
}
```

```toml [Codex (~/.codex/config.toml)]
[mcp_servers.masarat-kit]
command = "npx"
args = ["-y", "@masarat-tech/kit", "mcp"]
```

:::

Outside a project, or in one that uses both frameworks, add `--framework vue|react` to the command. Without it, each tool call names its framework.

## Tools

| Tool | What it gives the assistant |
| --- | --- |
| `kit_list_items` | Every item with what it is for. Filter by `type` or `query`. |
| `kit_get_item` | One item: description, files, packages, the items it needs, and its source code. |
| `kit_plan_add` | What `kit add` would copy and install for some items, and the command. Changes nothing. |
| `kit_list_guides` | These guides and the agent rules (forms, tables, styling...). |
| `kit_get_guide` | The text of one guide or rule. |

A good first prompt: "Use the kit MCP to find what the kit has for a data table with filters, then build the page."
