# Dropmill AI Plugin & MCP Router

Connect **Antigravity, Claude Desktop, Claude Code, OpenAI Codex CLI, or Cursor** to Dropmill through a single **3-tool stdio MCP router** (`dropmill_search`, `dropmill_run`, `dropmill_pipe`). Your assistant can run 171 tools directly: images, PDF, CSV, JSON, YAML, SQL, encoding, hashing, QR codes and ZIP files. It can also find the other tools, such as image, audio and video, and give you a link to open them in the browser app.

## Quick setup

You need Node.js 20 or newer. The server runs on your computer. Your AI app downloads it from dropmill.cv the first time, which can take a minute.

```json
{
  "mcpServers": {
    "dropmill": {
      "command": "npx",
      "args": ["-y", "https://dropmill.cv/dropmill-mcp.tgz"]
    }
  }
}
```

If the app cannot start `npx` on Windows, use `"command": "cmd"` and `"args": ["/c", "npx", "-y", "https://dropmill.cv/dropmill-mcp.tgz"]`.

### Claude Code
```bash
claude mcp add --scope user dropmill -- npx -y https://dropmill.cv/dropmill-mcp.tgz
```

On Windows, put `cmd /c` before `npx`.

### Command line
```bash
npx -y https://dropmill.cv/dropmill-mcp.tgz --cli search "merge pdf"
npx -y https://dropmill.cv/dropmill-mcp.tgz --cli run hash-generator "hello"
```

### From a copy of this repository
Run `npm ci`, then use `node` with the full path to `mcp/server.mjs`.

Tools that only work in the browser open at https://dropmill.cv. Set `DROPMILL_URL` to use another address.
