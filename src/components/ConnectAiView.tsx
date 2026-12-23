import { useMemo, useState } from "react";

import { searchTools, TOOLS } from "@/catalog/tools";
import { redactPii } from "@/engines/text-transforms";
import { Terminal, Code2, Copy, Check } from "lucide-react";

type ClientId = "Claude Code" | "Claude Desktop" | "Codex" | "Cursor" | "Antigravity" | "Terminal";
type Computer = "windows" | "other";

/** The website serves the server as an npm package. See mcp/pack.mjs. */
const PACKAGE = "https://dropmill.cv/dropmill-mcp.tgz";
/** Some apps on Windows cannot start npx directly. */
const launch = (computer: Computer) => (computer === "windows" ? ["cmd", "/c", "npx", "-y", PACKAGE] : ["npx", "-y", PACKAGE]);
const json = (computer: Computer) => {
  const [command, ...args] = launch(computer);
  return JSON.stringify({ mcpServers: { dropmill: { command, args } } }, null, 2);
};

const CLIENTS: Record<ClientId, { subtitle: string; file: string; code: (computer: Computer) => string }> = {
  "Claude Code": {
    subtitle: "Run this in a terminal.",
    file: "Terminal",
    code: (c) => `claude mcp add --scope user dropmill -- ${launch(c).join(" ")}`,
  },
  "Claude Desktop": {
    subtitle: "Open Settings, Developer, Edit Config. Add this to the file, then restart Claude.",
    file: "claude_desktop_config.json",
    code: json,
  },
  Codex: {
    subtitle: "Add this to ~/.codex/config.toml.",
    file: "config.toml",
    code: (c) => {
      const [command, ...args] = launch(c);
      return `[mcp_servers.dropmill]\ncommand = "${command}"\nargs = ${JSON.stringify(args)}\nstartup_timeout_sec = 90`;
    },
  },
  Cursor: { subtitle: "Add this to ~/.cursor/mcp.json.", file: "mcp.json", code: json },
  Antigravity: { subtitle: "Open Manage MCP Servers, View raw config, and add this.", file: "mcp_config.json", code: json },
  Terminal: {
    subtitle: "Try it without an AI app.",
    file: "Terminal",
    code: () => `npx -y ${PACKAGE} --cli search "merge pdf"\nnpx -y ${PACKAGE} --cli run hash-generator "hello"`,
  },
};

type DemoPreset = "zod" | "redact-hash" | "search" | "handoff";

export function ConnectAiView({ onOpenTool }: { onOpenTool?: (toolId: string) => void }) {
  const [client, setClient] = useState<ClientId>("Claude Code");
  const [copied, setCopied] = useState(false);
  const [demo, setDemo] = useState<DemoPreset>("zod");
  const [inputPayload, setInputPayload] = useState('{"id": 42, "email": "ada@example.com", "offline": true}');
  const [output, setOutput] = useState<string>("");

  const [copyError, setCopyError] = useState(false);
  const [computer, setComputer] = useState<Computer>(() => (/Win/.test(navigator.userAgent) ? "windows" : "other"));
  const config = CLIENTS[client].code(computer);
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
            input_text: "Contact ada@example.com at 192.168.1.5",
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
      const redacted = redactPii("Contact ada@example.com at 192.168.1.5");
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
          {(Object.keys(CLIENTS) as ClientId[]).map((id) => (
            <button
              key={id}
              aria-pressed={client === id}
              onClick={() => {
                setClient(id);
                setCopied(false);
                setCopyError(false);
              }}
            >
              {id}
            </button>
          ))}
        </div>
        <div className="wb-config">
          <div>
            <h3>Your computer</h3>
            <div className="wb-tabs">
              {(
                [
                  ["windows", "Windows"],
                  ["other", "Mac or Linux"],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  aria-pressed={computer === id}
                  onClick={() => {
                    setComputer(id);
                    setCopied(false);
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
            <h3>{client}</h3>
            <p>{CLIENTS[client].subtitle}</p>
            <p>
              You need <a href="https://nodejs.org" target="_blank" rel="noreferrer">Node.js 20 or newer</a>. The first start can take a minute while the tools download.
            </p>
            <p>The tools run on your computer. Dropmill does not upload your files, but your AI app can read what the tools return.</p>
          </div>
          <div className="wb-code">
            <header>
              {CLIENTS[client].file}
              <button onClick={copyConfig}>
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
