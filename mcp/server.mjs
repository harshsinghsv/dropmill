#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import readline from "node:readline";
import { fileURLToPath } from "node:url";
import { executeDropmillTool, executePipeline, runsHere } from "./engines.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CATALOG = JSON.parse(fs.readFileSync(path.join(__dirname, "catalog.json"), "utf8"));
const TOOL_BY_ID = new Map(CATALOG.map((t) => [t.id, t]));
const RUNNABLE = CATALOG.filter((t) => runsHere(t.id)).length;

function searchCatalog(query = "", category = "", limit = 6) {
  const q = String(query).trim().toLowerCase();
  const qWords = q.replace(/-/g, " ");
  const tokens = qWords.split(/\s+/).filter(Boolean);
  const max = Math.min(20, Math.max(1, Number(limit) || 6));
  const pool = category ? CATALOG.filter((t) => t.category === category) : CATALOG;
  const hit = (t) => ({
    id: t.id,
    name: t.name,
    category: t.category,
    runs_here: runsHere(t.id),
    description: t.description,
    accepts: t.accepts,
  });
  if (!q) return pool.slice(0, max).map(hit);

  const scored = [];
  for (const t of pool) {
    const title = t.name.toLowerCase();
    const id = t.id.toLowerCase();
    const desc = t.description.toLowerCase();
    const hay = `${title} ${id} ${desc} ${t.category} ${t.keywords.join(" ")}`.toLowerCase();
    let score = 0;
    if (id === q || title === q || title === qWords) score += 100;
    else if (title.startsWith(q) || title.startsWith(qWords) || id.startsWith(q)) score += 60;
    else if (title.includes(q) || title.includes(qWords) || id.includes(q)) score += 40;
    if (tokens.length > 1 && tokens.every((tok) => hay.includes(tok))) {
      score += 35 + tokens.filter((tok) => title.includes(tok)).length * 15;
    } else if (t.keywords.some((k) => k.toLowerCase().includes(q) || k.toLowerCase().includes(qWords))) {
      score += 25;
    }
    if (desc.includes(q) || desc.includes(qWords)) score += 15;
    if (t.category.toLowerCase().includes(q)) score += 10;
    if (score > 0) scored.push({ tool: t, score });
  }
  return scored
    .sort((a, b) => b.score - a.score || runsHere(b.tool.id) - runsHere(a.tool.id))
    .slice(0, max)
    .map((x) => hit(x.tool));
}

const MCP_TOOLS = [
  {
    name: "dropmill_search",
    description:
      `Search Dropmill's ${CATALOG.length} local tools. ${RUNNABLE} run directly through dropmill_run (images, PDF, CSV/JSON/YAML, SQL, schemas, encoding, hashing, QR, files) and are marked runs_here: true. The rest, including audio, video and design tools, only open in the browser app.`,
    inputSchema: {
      type: "object",
      properties: {
        query: { type: "string", description: "Keywords describing the task (e.g. 'merge pdf', 'compress image', 'passport photo', 'json to zod', 'sha256', 'qr code')" },
        category: { type: "string", description: "Optional category slug (images, pdf, data, developer, text, design, files, utilities, business, social, security, media, ai-studio, diagrams, sharing)" },
        limit: { type: "number", description: "Max results (default 6, max 20)" },
      },
      required: ["query"],
    },
  },
  {
    name: "dropmill_run",
    description:
      "Run one Dropmill tool marked runs_here: true on input_text or local files. Set output_file for image, PDF and ZIP results. Other tools return a browser link and are NOT run.",
    inputSchema: {
      type: "object",
      properties: {
        tool_id: { type: "string", description: "Tool ID from dropmill_search (e.g. 'pdf-merge', 'json-to-schema', 'hash-generator', 'text-redactor', 'zip-create', 'qr-generator')" },
        input_text: { type: "string", description: "Text, JSON, CSV, or payload string input" },
        input_file: { type: "string", description: "Path to a local file input" },
        input_files: { type: "array", items: { type: "string" }, description: "Paths to multiple local input files (for merge, zip, duplicate scan)" },
        output_file: { type: "string", description: "Optional path to write binary/text output cleanly on disk" },
        options: { type: "object", description: "Tool-specific parameters, e.g. { pages: '1,3-5' }, { angle: 90 }, { width: 1200 }, { target_kb: 200 }, { standard: 'us' }, { target: 'zod' }, { dir: 'decode' }, { column: 'price' }. If one is missing, the error says what to set." },
      },
      required: ["tool_id"],
    },
  },
  {
    name: "dropmill_pipe",
    description:
      "Run several runs_here: true tools in order, passing each result to the next. Stops with an error if any step fails.",
    inputSchema: {
      type: "object",
      properties: {
        steps: {
          type: "array",
          description: "Ordered list of { tool_id, options? }",
          items: {
            type: "object",
            properties: {
              tool_id: { type: "string" },
              options: { type: "object" },
            },
            required: ["tool_id"],
          },
        },
        input_text: { type: "string" },
        input_file: { type: "string" },
        input_files: { type: "array", items: { type: "string" } },
        output_file: { type: "string" },
      },
      required: ["steps"],
    },
  },
];

async function handleToolCall(name, args = {}) {
  if (name === "dropmill_search") {
    const hits = searchCatalog(args.query, args.category, args.limit);
    return {
      content: [{ type: "text", text: JSON.stringify({ totalCatalogTools: CATALOG.length, matches: hits }, null, 2) }],
    };
  }

  if (name === "dropmill_run") {
    const tool = TOOL_BY_ID.get(args.tool_id);
    if (!tool) {
      return {
        isError: true,
        content: [{ type: "text", text: `Unknown tool_id "${args.tool_id}". Call dropmill_search first.` }],
      };
    }
    const res = await executeDropmillTool(tool, args);
    if (!res.ok) return { isError: true, content: [{ type: "text", text: `${tool.id} failed: ${res.error}` }] };
    if (res.output_text === undefined) return { content: [{ type: "text", text: JSON.stringify(res, null, 2) }] };
    // The result stays alone in the first block; notes about it go in a second one.
    return { content: [res.output_text, res.summary].filter((t) => t !== undefined).map((t) => ({ type: "text", text: t })) };
  }

  if (name === "dropmill_pipe") {
    const steps = Array.isArray(args.steps) ? args.steps : [];
    if (!steps.length) {
      return { isError: true, content: [{ type: "text", text: "Provide at least 1 step in steps[]" }] };
    }
    const resolved = [];
    for (const [i, st] of steps.entries()) {
      const tool = TOOL_BY_ID.get(st?.tool_id);
      if (!tool) {
        return { isError: true, content: [{ type: "text", text: `Step ${i + 1}: unknown tool_id "${st?.tool_id}". Nothing was run.` }] };
      }
      resolved.push({ tool, options: st.options });
    }
    const { ok, error, log, ...output } = await executePipeline(resolved, args);
    if (!ok) return { isError: true, content: [{ type: "text", text: error }] };
    return { content: [{ type: "text", text: JSON.stringify({ pipelineStepsCompleted: steps.length, log, ...output }, null, 2) }] };
  }

  return { isError: true, content: [{ type: "text", text: `Unknown MCP tool: ${name}` }] };
}

// Optional CLI mode: node mcp/server.mjs --cli search "pdf merge"
if (process.argv.includes("--cli")) {
  const idx = process.argv.indexOf("--cli");
  const cmd = process.argv[idx + 1];
  const arg1 = process.argv[idx + 2];
  const arg2 = process.argv[idx + 3];
  if (cmd === "search") {
    console.log(JSON.stringify(searchCatalog(arg1 || ""), null, 2));
  } else if (cmd === "run" && arg1) {
    const out = await handleToolCall("dropmill_run", { tool_id: arg1, input_text: arg2 });
    console.log(out.content[0].text);
    if (out.isError) process.exitCode = 1;
  } else {
    console.log("Usage: node mcp/server.mjs --cli <search|run> <query|tool_id> [input_text]");
  }
  process.exit();
}

// Stdio JSON-RPC 2.0 MCP Server (sequentially awaits each message before EOF exit)
const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
for await (const line of rl) {
  const trimmed = line.trim();
  if (!trimmed) continue;
  let req;
  try {
    req = JSON.parse(trimmed);
  } catch {
    continue;
  }
  const { id, method, params } = req;
  if (method === "notifications/initialized") continue;

  const send = (result) => {
    if (id !== undefined) process.stdout.write(JSON.stringify({ jsonrpc: "2.0", id, result }) + "\n");
  };
  const sendErr = (code, message) => {
    if (id !== undefined) process.stdout.write(JSON.stringify({ jsonrpc: "2.0", id, error: { code, message } }) + "\n");
  };

  try {
    if (method === "initialize") {
      send({
        protocolVersion: "2024-11-05",
        capabilities: { tools: {} },
        serverInfo: { name: "dropmill-mcp", version: "1.0.0" },
      });
    } else if (method === "ping") {
      send({});
    } else if (method === "tools/list") {
      send({ tools: MCP_TOOLS });
    } else if (method === "tools/call") {
      send(await handleToolCall(params?.name, params?.arguments ?? {}));
    } else {
      sendErr(-32601, `Method not found: ${method}`);
    }
  } catch (e) {
    sendErr(-32603, e instanceof Error ? e.message : String(e));
  }
}
