# Dropmill AI Plugin & MCP Router

Connect **Antigravity, Claude Desktop, Claude Code, OpenAI Codex CLI, or Cursor** to all 567 Dropmill utilities via a single **3-tool stdio MCP router** (`dropmill_search`, `dropmill_run`, `dropmill_pipe`) — eliminating 40K-token tool-schema bloat and multi-thousand-token script generation.

## Quick Setup

```json
{
  "mcpServers": {
    "dropmill": {
      "command": "node",
      "args": ["d:/fkjellykit/mcp/server.mjs"]
    }
  }
}
```

### Claude Code
```bash
claude mcp add dropmill -- node d:/fkjellykit/mcp/server.mjs
```

### CLI Fallback (for bash-only agents)
```bash
node d:/fkjellykit/mcp/server.mjs --cli search "merge pdf"
node d:/fkjellykit/mcp/server.mjs --cli run json-to-schema '{"id":1,"active":true}'
```
