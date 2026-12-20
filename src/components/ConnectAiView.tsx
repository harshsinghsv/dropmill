import { useMemo, useState } from "react";

import { searchTools, TOOLS } from "@/catalog/tools";
import { redactPii } from "@/engines/text-transforms";
import { Terminal, Code2, Copy, Check } from "lucide-react";

type ClientId = "Antigravity" | "Claude" | "Claude Desktop" | "Codex" | "Cursor" | "CLI";

const CLIENT_CONFIGS: Record<ClientId, { subtitle: string; code: string }> = {
  Antigravity: {
    subtitle: "Add this server to your MCP configuration or install the bundled plugin.",
    code: `{
  "mcpServers": {
    "dropmill": {
      "command": "node",
      "args": ["d:/fkjellykit/mcp/server.mjs"]
    }
  }
}`,
  },
  Claude: {
    subtitle: "Run this command in a terminal with Claude Code installed.",
    code: "claude mcp add dropmill -- node d:/fkjellykit/mcp/server.mjs",
  },
  "Claude Desktop": {
    subtitle: "Add this entry to claude_desktop_config.json.",
    code: JSON.stringify(
      { mcpServers: { dropmill: { command: "node", args: ["d:/fkjellykit/mcp/server.mjs"] } } },
      null,
      2,
    ),
  },
  Codex: {
    subtitle: "OpenAI Codex CLI (~/.codex/config.toml)",
    code: `[mcp_servers.dropmill]
command = "node"
args = ["d:/fkjellykit/mcp/server.mjs"]`,
  },
  Cursor: {
    subtitle: "Cursor workspace config (.cursor/mcp.json)",
    code: `{
  "mcpServers": {
    "dropmill": {
      "command": "node",
      "args": ["d:/fkjellykit/mcp/server.mjs"]
    }
  }
}`,
  },
  CLI: {
    subtitle: "Run these examples in a shell with Node.js installed.",
    code: `node d:/fkjellykit/mcp/server.mjs --cli search "merge pdf"
node d:/fkjellykit/mcp/server.mjs --cli run json-to-schema '{"id":1,"active":true}'`,
  },
};

type DemoPreset = "zod" | "redact-hash" | "search" | "handoff";

export function ConnectAiView({ onOpenTool }: { onOpenTool?: (toolId: string) => void }) {
  const [client, setClient] = useState<ClientId>("Antigravity");
  const [copied, setCopied] = useState(false);
  const [demo, setDemo] = useState<DemoPreset>("zod");
  const [inputPayload, setInputPayload] = useState('{"id": 42, "email": "ada@dropmill.local", "offline": true}');
  const [output, setOutput] = useState<string>("");

  const [copyError, setCopyError] = useState(false);
  const [root, setRoot] = useState("d:/fkjellykit");
  const path = root.trim().replaceAll("\\", "/").replace(/\/+$/, "");
  const config = CLIENT_CONFIGS[client].code.replaceAll("d:/fkjellykit/mcp/server.mjs", () =>
    client === "CLI" || client === "Claude"
      ? "'" + (path + "/mcp/server.mjs").replaceAll("'", "'\\''") + "'"
      : JSON.stringify(path + "/mcp/server.mjs").slice(1, -1),
  );
  const copyConfig = async () => {
    try {
      await navigator.clipboard.writeText(config);
      setCopied(true);
      setCopyError(false);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopyError(true);
    }
  };

  const requestJson = useMemo(() => {
    if (demo === "search")
      return JSON.stringify({ tool: "dropmill_search", arguments: { query: "merge pdf" } }, null, 2);
    if (demo === "redact-hash") {
      return JSON.stringify(
        {
          tool: "dropmill_pipe",
          arguments: {
            steps: [{ tool_id: "text-redactor" }, { tool_id: "hash-generator" }],
            input_text: "Contact ada@dropmill.local at 192.168.1.5",
          },
        },
        null,
        2,
      );
    }
    if (demo === "handoff") {
      return JSON.stringify(
        {
          tool: "dropmill_run",
          arguments: { tool_id: "screenshot-studio", options: { chrome: "mac-dark" } },
        },
        null,
        2,
      );
    }
    return JSON.stringify(
      {
        tool: "dropmill_run",
        arguments: { tool_id: "json-to-schema", input_text: inputPayload, options: { target: "zod" } },
      },
      null,
      2,
    );
  }, [demo, inputPayload]);

  const runDemo = async () => {
    if (demo === "search") {
      const hits = searchTools("merge pdf")
        .slice(0, 4)
        .map((t) => ({ id: t.id, name: t.title, category: t.category }));
      setOutput(JSON.stringify({ totalCatalogTools: TOOLS.length, matches: hits }, null, 2));
      return;
    }
    if (demo === "handoff") {
      setOutput(
        JSON.stringify(
          {
            mode: "interactive_browser_handoff",
            web_url: `${window.location.origin}/#tool=screenshot-studio`,
            note: "Ready to open visual canvas directly for user polish.",
          },
          null,
          2,
        ),
      );
      return;
    }
    if (demo === "redact-hash") {
      const redacted = redactPii("Contact ada@dropmill.local at 192.168.1.5");
      const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(redacted));
      const sha256 = Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
      setOutput(JSON.stringify({ pipelineStepsCompleted: 2, redactedPreview: redacted, sha256 }, null, 2));
      return;
    }
    try {
      const obj = JSON.parse(inputPayload);
      const entries = Object.entries(obj).map(([k, v]) => {
        const z = typeof v === "number" ? "z.number()" : typeof v === "boolean" ? "z.boolean()" : "z.string()";
        return `  ${k}: ${z},`;
      });
      setOutput(`import { z } from "zod";\n\nexport const RecordSchema = z.object({\n${entries.join("\n")}\n});`);
    } catch (e) {
      setOutput(e instanceof Error ? e.message : "Invalid JSON");
    }
  };

  return (
    <div className="wb-stack">
      <section className="wb-panel">
        <h2>
          <Terminal /> Client setup
        </h2>
        <div className="wb-tabs">
          {(Object.keys(CLIENT_CONFIGS) as ClientId[]).map((id) => (
            <button
              key={id}
              aria-pressed={client === id}
              onClick={() => {
                setClient(id);
                setCopied(false);
                setCopyError(false);
              }}
            >
              {id === "Claude" ? "Claude Code" : id}
            </button>
          ))}
        </div>
        <div className="wb-config">
          <div>
            <h3>Project folder</h3>
            <input
              aria-label="Project folder"
              value={root}
              onChange={(e) => {
                setRoot(e.target.value);
                setCopied(false);
              }}
            />
            <p>
              Choose the folder containing <code>mcp/server.mjs</code> on the computer running your client.
            </p>
            <h3>{client === "CLI" ? "Command line" : client} setup</h3>
            <p>{CLIENT_CONFIGS[client].subtitle}</p>
            {client === "Antigravity" && <code>{path}/plugin</code>}
          </div>
          <div className="wb-code">
            <header>
              {client === "Codex"
                ? "config.toml"
                : client === "CLI" || client === "Claude"
                  ? "Terminal"
                  : "MCP configuration"}
              <button disabled={!path} onClick={copyConfig}>
                {copied ? <Check /> : <Copy />}
                {copied ? "Copied" : "Copy"}
              </button>
            </header>
            <pre>{config}</pre>
            {copyError && <p>Copy the configuration manually. Clipboard access is unavailable.</p>}
          </div>
        </div>
      </section>
      <section className="wb-panel space-y-4">
        <h2>
          <Code2 /> Request examples
        </h2>
        <p>Try a request in this browser. These examples run independently of your client connection.</p>
        <div className="wb-tabs">
          {(
            [
              ["zod", "JSON to Zod"],
              ["redact-hash", "Redact & hash"],
              ["search", "Search tools"],
              ["handoff", "Open a tool"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              aria-pressed={demo === id}
              onClick={() => {
                setDemo(id);
                setOutput("");
              }}
            >
              {label}
            </button>
          ))}
        </div>
        {demo === "zod" && (
          <input
            value={inputPayload}
            aria-label="Example JSON"
            onChange={(e) => {
              setInputPayload(e.target.value);
              setOutput("");
            }}
            className="w-full rounded-xl border border-black/10 dark:border-white/10 bg-widget-page px-3 py-2 font-mono text-[12px] text-heading outline-none focus:border-ios-blue"
          />
        )}

        <div className="wb-example grid gap-3 md:grid-cols-2">
          <div>
            <div className="mb-1.5 flex items-center justify-between text-[11px] font-medium text-tertiary">
              <span>Request</span>
              <button
                type="button"
                onClick={runDemo}
                className="cursor-pointer rounded-md action-fill px-2.5 py-1 text-[11px] font-semibold hover:opacity-90"
              >
                Run example
              </button>
            </div>
            <pre className="m-0 min-h-[140px] overflow-x-auto rounded-xl bg-[#0d1017] p-3 font-mono text-[11.5px] text-sky-200">
              {requestJson}
            </pre>
          </div>
          <div>
            <div className="mb-1.5 flex items-center justify-between text-[11px] font-medium text-tertiary">
              <span>Example response</span>
              {demo === "handoff" && onOpenTool && (
                <button
                  type="button"
                  onClick={() => onOpenTool("screenshot-studio")}
                  className="cursor-pointer text-ios-blue hover:underline"
                >
                  Open Screenshot Studio ↗
                </button>
              )}
            </div>
            <pre className="m-0 min-h-[140px] overflow-x-auto rounded-xl bg-[#0d1017] p-3 font-mono text-[11.5px] text-emerald-300">
              {output || "Run the example to see the response."}
            </pre>
          </div>
        </div>
      </section>
    </div>
  );
}
