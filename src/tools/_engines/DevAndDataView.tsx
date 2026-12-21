import { SourceActions, useTextFile } from "./ui";
import { CsvStudio } from "./CsvStudio";
import { useEffect, useMemo, useState } from "react";
import { runLocalSql, type RowRecord } from "@/engines/sql-query";
import { encodeText } from "@/engines/text-transforms";
import {
  buildGitignore,
  calcSubnet,
  formatCss,
  formatHtmlOrXml,
  formatSql,
  yamlToJsonOrYaml,
} from "@/engines/dev-transforms";
import type { ToolComponentProps } from "@/engines/types";
import {
  BTN_PRIMARY,
  BTN_SECONDARY,
  CopyButton,
  DownloadButton,
  downloadBlob,
  INPUT_CLS,
  PipeBar,
  SectionCard,
  StatTile,
  TEXTAREA_CLS,
} from "./ui";

function parseCsvRows(csv: string): { headers: string[]; rows: RowRecord[] } {
  const lines = csv.trim().split(/\r?\n/).filter(Boolean);
  if (!lines.length) return { headers: [], rows: [] };
  const headers = lines[0].split(",").map((h) => h.trim().replace(/^"|"$/g, ""));
  const rows: RowRecord[] = lines.slice(1).map((line) => {
    const vals = line.split(",").map((v) => v.trim().replace(/^"|"$/g, ""));
    const rec: RowRecord = {};
    headers.forEach((h, i) => (rec[h] = vals[i] ?? ""));
    return rec;
  });
  return { headers, rows };
}

export function DevAndDataView({ meta, initialData, onPipe }: ToolComponentProps) {
  const impl = meta.impl;
  const preset = (meta.preset ?? {}) as Record<string, string | boolean | number>;

  const [input, setInput] = useState(
    initialData?.text ??
      (impl === "csv-studio" || impl === "csv-convert" || impl === "sql-tools" || meta.id === "csv-to-json"
        ? "name,role,salary\nAda,Staff Engineer,185000\nLinus,Architect,210000\nGrace,Principal,195000\nAlan,Researcher,172000"
        : impl === "yaml-formatter"
          ? "name: dropmill\nversion: 3.0\noffline: true\ntools:\n  - images\n  - pdf\n  - ai-studio"
          : impl === "xml-formatter" || impl === "code-playground"
            ? "<div style='padding:16px;font-family:sans-serif'><h2>Dropmill Preview</h2><p>Sandboxed offline HTML/CSS/SVG preview.</p></div>"
            : impl === "sql-formatter"
              ? "select id, name, email from users where active = 1 and role = 'admin' order by name desc limit 25"
              : JSON.stringify({ app: "Dropmill", localFirst: true, version: 3, tools: 558 }, null, 2)),
  );
  const fileError = useTextFile(initialData?.files?.[0], setInput);
  const [secondary, setSecondary] = useState("Line 1\nLine 2 Modified\nLine 3");
  const [sqlQuery, setSqlQuery] = useState(
    "SELECT name, role, salary FROM data WHERE salary >= 180000 ORDER BY salary DESC",
  );
  const [regexPat, setRegexPat] = useState("[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}");
  const [regexFlags, setRegexFlags] = useState("g");
  const [encMode, setEncMode] = useState(
    impl === "base64"
      ? "b64-enc"
      : impl === "url-encoder"
        ? "url-enc"
        : impl === "html-entities"
          ? "html-enc"
          : String(preset.mode || "b64-enc"),
  );
  const [cidr, setCidr] = useState("192.168.10.42/24");
  const [unixTs, setUnixTs] = useState(() => Math.floor(Date.now() / 1000));
  const [cronExpr, setCronExpr] = useState("0 9 * * 1-5");
  const [chmod, setChmod] = useState(0o755);
  const [lastKey, setLastKey] = useState<{ key: string; code: string; which: number } | null>(null);
  const [gitStack, setGitStack] = useState("Node / TypeScript");
  const [timerSec, setTimerSec] = useState(300);
  const [timerRunning, setTimerRunning] = useState(false);

  useEffect(() => {
    if (!timerRunning) return;
    const t = setInterval(() => setTimerSec((s) => (s > 0 ? s - 1 : 0)), 1000);
    return () => clearInterval(t);
  }, [timerRunning]);

  useEffect(() => {
    if (impl !== "keyboard-tester") return;
    const h = (e: KeyboardEvent) => {
      e.preventDefault();
      setLastKey({ key: e.key, code: e.code, which: e.keyCode });
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [impl]);

  const regexMatches = useMemo(() => {
    if (impl !== "regex-tester" && impl !== "regex-tools") return [];
    try {
      const rx = new RegExp(regexPat, regexFlags.includes("g") ? regexFlags : regexFlags + "g");
      return Array.from(input.matchAll(rx), (m) => m[0]);
    } catch {
      return ["Invalid regex"];
    }
  }, [impl, input, regexPat, regexFlags]);

  if (impl === "csv-studio")
    return <CsvStudio id={meta.id} value={input} change={setInput} error={fileError} onPipe={onPipe} />;

  if (impl === "sql-tools") {
    const parsed = parseCsvRows(input);
    const res = runLocalSql(parsed.rows, sqlQuery);
    return (
      <div className="space-y-4">
        <input
          aria-label="SQL query"
          value={sqlQuery}
          onChange={(e) => setSqlQuery(e.target.value)}
          className={INPUT_CLS + " font-mono"}
        />
        <div className="editor-pair">
          <SectionCard title="CSV dataset" right={<SourceActions value={input} onChange={setInput} />}>
            <textarea
              aria-label="Source"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className={TEXTAREA_CLS}
            />
          </SectionCard>
          {res.error ? (
            <SectionCard title="Query results">
              <div className="editor-surface" role="alert">
                {res.error}
              </div>
            </SectionCard>
          ) : (
            <SectionCard title={`Query Results (${res.rows.length} rows)`}>
              <div className="editor-surface">
                <table className="data-table">
                  <thead>
                    <tr className="border-b border-black/10 dark:border-white/10">
                      {res.headers.map((h) => (
                        <th key={h} className="py-1.5 pr-4 font-semibold">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {res.rows.map((r, i) => (
                      <tr key={i} className="border-b border-black/[0.04] dark:border-white/[0.04]">
                        {res.headers.map((h) => (
                          <td key={h} className="py-1.5 pr-4 tabular-nums">
                            {String(r[h] ?? "")}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </SectionCard>
          )}
        </div>
      </div>
    );
  }

  if (impl === "code-playground") {
    return (
      <div className="editor-pair">
        <SectionCard title="HTML / SVG / CSS Source">
          <textarea
            aria-label="Source"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className={TEXTAREA_CLS + " min-h-[260px]"}
          />
        </SectionCard>
        <SectionCard title="Sandboxed Live Preview">
          <iframe
            title="Sandbox"
            sandbox=""
            srcDoc={input}
            className="w-full min-h-[260px] rounded-xl bg-white border border-black/10"
          />
        </SectionCard>
      </div>
    );
  }

  if (impl === "network-tools") {
    const net = calcSubnet(cidr);
    return (
      <div className="studio-columns">
        <SectionCard title="IPv4 CIDR Block">
          <div className="space-y-3">
            <input
              value={cidr}
              onChange={(e) => setCidr(e.target.value)}
              className={INPUT_CLS + " font-mono"}
              placeholder="192.168.1.0/24"
            />
            <div className="flex flex-wrap gap-1.5">
              {["192.168.10.42/24", "10.0.0.0/16", "172.16.4.0/22"].map((ex) => (
                <button key={ex} type="button" onClick={() => setCidr(ex)} className={BTN_SECONDARY}>
                  {ex}
                </button>
              ))}
            </div>
          </div>
        </SectionCard>
        <SectionCard title="Subnet Breakdown">
          {net ? (
            <div className="grid grid-cols-1 @md:grid-cols-2 gap-3">
              <StatTile label="Network Address" value={net.network} />
              <StatTile label="Broadcast" value={net.broadcast} />
              <StatTile label="Subnet Mask" value={net.netmask} />
              <StatTile label="First Host" value={net.firstHost} />
              <StatTile label="Last Host" value={net.lastHost} />
              <StatTile label="Usable Hosts" value={net.usableHosts.toLocaleString()} />
            </div>
          ) : (
            <div className="text-[12.5px] text-[var(--ios-red)]">Enter a valid IPv4 CIDR (e.g. 10.0.0.0/16)</div>
          )}
        </SectionCard>
      </div>
    );
  }

  if (
    impl === "timestamp-converter" ||
    impl === "date-difference" ||
    impl === "date-tools" ||
    impl === "timezone-converter"
  ) {
    const d = new Date(unixTs * 1000);
    const valid = !Number.isNaN(d.getTime());
    return (
      <div className="studio-columns">
        <SectionCard title="Unix Timestamp (seconds)">
          <div className="space-y-3">
            <div className="flex gap-2">
              <input
                type="number"
                value={unixTs}
                onChange={(e) => setUnixTs(Number(e.target.value))}
                className={INPUT_CLS + " font-mono"}
              />
              <button type="button" onClick={() => setUnixTs(Math.floor(Date.now() / 1000))} className={BTN_PRIMARY}>
                Now
              </button>
            </div>
            <p className="text-xs text-secondary">
              Converts epoch seconds instantly to UTC ISO-8601, your local clock, Tokyo, and New York timezones.
            </p>
          </div>
        </SectionCard>
        <SectionCard title="Converted Dates & Timezones">
          {valid ? (
            <div className="grid grid-cols-1 @md:grid-cols-2 gap-3">
              <StatTile label="ISO 8601 (UTC)" value={d.toISOString()} />
              <StatTile label="Local Date & Time" value={d.toLocaleString()} />
              <StatTile label="Tokyo (Asia/Tokyo)" value={d.toLocaleString("en-US", { timeZone: "Asia/Tokyo" })} />
              <StatTile
                label="New York (America/New_York)"
                value={d.toLocaleString("en-US", { timeZone: "America/New_York" })}
              />
            </div>
          ) : (
            <div className="text-xs text-secondary">Enter a valid Unix timestamp.</div>
          )}
        </SectionCard>
      </div>
    );
  }

  if (impl === "timer") {
    const m = Math.floor(timerSec / 60);
    const s = timerSec % 60;
    return (
      <div className="space-y-4 text-center">
        <SectionCard title="Focus / Interval Timer">
          <div className="py-6 text-5xl font-bold tabular-nums">
            {String(m).padStart(2, "0")}:{String(s).padStart(2, "0")}
          </div>
          <div className="flex justify-center gap-2">
            <button type="button" onClick={() => setTimerRunning((v) => !v)} className={BTN_PRIMARY}>
              {timerRunning ? "Pause" : "Start"}
            </button>
            <button
              type="button"
              onClick={() => {
                setTimerRunning(false);
                setTimerSec(300);
              }}
              className={BTN_SECONDARY}
            >
              5m
            </button>
            <button
              type="button"
              onClick={() => {
                setTimerRunning(false);
                setTimerSec(1500);
              }}
              className={BTN_SECONDARY}
            >
              25m Pomodoro
            </button>
          </div>
        </SectionCard>
      </div>
    );
  }

  if (impl === "chmod-calculator") {
    const oct = chmod.toString(8).padStart(3, "0");
    const bits = [0o400, 0o200, 0o100, 0o040, 0o020, 0o010, 0o004, 0o002, 0o001];
    const syms = bits.map((b, i) => (chmod & b ? "rwxrwxrwx"[i] : "-")).join("");
    return (
      <div className="studio-columns">
        <SectionCard title="Permission Matrix">
          <div className="grid grid-cols-1 @md:grid-cols-3 gap-3">
            {["Owner", "Group", "Public"].map((who, row) => (
              <div key={who} className="rounded-xl border border-black/10 dark:border-white/10 p-3">
                <div className="mb-1.5 text-[12px] font-semibold text-foreground">{who}</div>
                {["Read", "Write", "Execute"].map((perm, col) => {
                  const bit = bits[row * 3 + col];
                  return (
                    <label key={perm} className="flex items-center gap-2 py-1 text-[12.5px]">
                      <input type="checkbox" checked={Boolean(chmod & bit)} onChange={() => setChmod((c) => c ^ bit)} />
                      <span>{perm}</span>
                    </label>
                  );
                })}
              </div>
            ))}
          </div>
        </SectionCard>
        <SectionCard title="Computed UNIX Permissions" right={<CopyButton value={`chmod ${oct}`} />}>
          <div className="grid grid-cols-1 @md:grid-cols-2 gap-3">
            <StatTile label="Octal" value={`chmod ${oct}`} />
            <StatTile label="Symbolic" value={`-${syms}`} />
          </div>
        </SectionCard>
      </div>
    );
  }

  if (impl === "keyboard-tester" || impl === "browser-info" || impl === "user-agent") {
    return (
      <div className="space-y-4">
        {impl === "keyboard-tester" && (
          <SectionCard title="Press Any Key">
            <div className="py-6 text-center">
              <div className="text-2xl font-bold">{lastKey ? lastKey.key : "Waiting for keystroke…"}</div>
              {lastKey && (
                <div className="mt-1 text-[12px] text-muted-foreground">
                  code: {lastKey.code} • keyCode: {lastKey.which}
                </div>
              )}
            </div>
          </SectionCard>
        )}
        <div className="grid grid-cols-1 @md:grid-cols-2 gap-3">
          <StatTile label="User Agent" value={navigator.userAgent} />
          <StatTile label="Language & Platform" value={`${navigator.language} • ${navigator.platform}`} />
          <StatTile label="Viewport" value={`${window.innerWidth} × ${window.innerHeight}`} />
          <StatTile label="Hardware Cores" value={navigator.hardwareConcurrency ?? "Unknown"} />
        </div>
      </div>
    );
  }

  if (impl === "cron-helper") {
    const parts = cronExpr.trim().split(/\s+/);
    const labels = ["Minute", "Hour", "Day (Month)", "Month", "Day (Week)"];
    return (
      <div className="studio-columns">
        <SectionCard title="5-Field Cron Expression" right={<CopyButton value={cronExpr} />}>
          <input value={cronExpr} onChange={(e) => setCronExpr(e.target.value)} className={INPUT_CLS + " font-mono"} />
          <div className="mt-3 flex flex-wrap gap-1.5">
            {["*/5 * * * *", "0 9 * * 1-5", "0 0 * * 0", "30 2 1 * *"].map((c) => (
              <button key={c} type="button" onClick={() => setCronExpr(c)} className={BTN_SECONDARY}>
                {c}
              </button>
            ))}
          </div>
        </SectionCard>
        <SectionCard title="Parsed Schedule Fields">
          <div className="grid grid-cols-2 @md:grid-cols-3 gap-2.5">
            {labels.map((lbl, i) => (
              <StatTile key={lbl} label={lbl} value={parts[i] ?? "—"} />
            ))}
          </div>
        </SectionCard>
      </div>
    );
  }

  if (impl === "git-tools") {
    const gi = buildGitignore(gitStack);
    return (
      <div className="studio-columns">
        <SectionCard title="Stack Preset">
          <div className="flex flex-wrap gap-2">
            {["Node / TypeScript", "Next.js", "Python", "Rust", "Go"].map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setGitStack(s)}
                className={gitStack === s ? BTN_PRIMARY : BTN_SECONDARY}
              >
                {s}
              </button>
            ))}
          </div>
        </SectionCard>
        <SectionCard title=".gitignore & Git Commands" right={<CopyButton value={gi} />}>
          <textarea readOnly value={gi} className={TEXTAREA_CLS + " min-h-[280px]"} />
        </SectionCard>
      </div>
    );
  }

  if (impl === "diff-checker") {
    const aLines = input.split("\n");
    const bLines = secondary.split("\n");
    const maxLen = Math.max(aLines.length, bLines.length);
    return (
      <div className="space-y-4">
        <div className="editor-pair">
          <SectionCard title="Original (A)">
            <textarea value={input} onChange={(e) => setInput(e.target.value)} className={TEXTAREA_CLS} />
          </SectionCard>
          <SectionCard title="Modified (B)">
            <textarea value={secondary} onChange={(e) => setSecondary(e.target.value)} className={TEXTAREA_CLS} />
          </SectionCard>
        </div>
        <SectionCard title="Line-by-Line Diff">
          <div className="font-mono text-[12px] space-y-1">
            {Array.from({ length: maxLen }, (_, i) => {
              const a = aLines[i] ?? "";
              const b = bLines[i] ?? "";
              const same = a === b;
              return (
                <div key={i} className={`rounded px-2 py-0.5 ${same ? "opacity-60" : "bg-[var(--ios-orange)]/15"}`}>
                  {same ? `  ${a}` : `- ${a}  |  + ${b}`}
                </div>
              );
            })}
          </div>
        </SectionCard>
      </div>
    );
  }

  if (impl === "uuid-generator") {
    const ids = Array.from({ length: 8 }, () => crypto.randomUUID());
    return (
      <SectionCard title="Cryptographic UUID v4 Batch" right={<CopyButton value={ids.join("\n")} label="Copy All" />}>
        <textarea readOnly value={ids.join("\n")} className={TEXTAREA_CLS} />
      </SectionCard>
    );
  }

  // Transform engines: JSON, CSV, YAML, XML, SQL formatter, Code formatter, Encoding, Regex
  let output = "";
  let errorMsg = "";

  if (impl === "json-studio" || impl === "json-transform") {
    try {
      const obj = JSON.parse(input);
      if (meta.id === "json-minifier") output = JSON.stringify(obj);
      else if (meta.id === "json-unescape") output = typeof obj === "string" ? obj : JSON.stringify(obj);
      else if (meta.id === "json-escape") output = JSON.stringify(input);
      else if (meta.id === "json-sort-keys")
        output = JSON.stringify(
          obj,
          (_, v) =>
            v && typeof v === "object" && !Array.isArray(v)
              ? Object.fromEntries(
                  Object.keys(v)
                    .sort()
                    .map((key) => [key, v[key]]),
                )
              : v,
          2,
        );
      else output = JSON.stringify(obj, null, 2);
    } catch (e) {
      errorMsg = e instanceof Error ? e.message : "Invalid JSON";
    }
  } else if (impl === "json-csv" || impl === "csv-convert") {
    if (input.trim().startsWith("[") || input.trim().startsWith("{")) {
      try {
        const arr = JSON.parse(input);
        const rows = Array.isArray(arr) ? arr : [arr];
        const keys = Array.from(new Set(rows.flatMap((r) => Object.keys(r))));
        output = [keys.join(","), ...rows.map((r) => keys.map((k) => JSON.stringify(r[k] ?? "")).join(","))].join("\n");
      } catch (e) {
        errorMsg = e instanceof Error ? e.message : "Parse error";
      }
    } else {
      const parsed = parseCsvRows(input);
      output = JSON.stringify(parsed.rows, null, 2);
    }
  } else if (impl === "yaml-formatter") {
    output = yamlToJsonOrYaml(input, meta.id.includes("to-json"));
  } else if (impl === "xml-formatter") {
    output = formatHtmlOrXml(input, meta.id.includes("minify"));
  } else if (impl === "sql-formatter") {
    output = formatSql(input, meta.id.includes("minify"));
  } else if (impl === "code-format") {
    output = meta.id.includes("css")
      ? formatCss(input, meta.id.includes("minify"))
      : formatHtmlOrXml(input, meta.id.includes("minify"));
  } else if (
    impl === "encoding-converter" ||
    impl === "base64" ||
    impl === "url-encoder" ||
    impl === "html-entities" ||
    impl === "url-tools"
  ) {
    output = encodeText(input, encMode);
  } else if (impl === "mock-data") {
    output = JSON.stringify(
      Array.from({ length: 10 }, (_, i) => ({
        id: crypto.randomUUID(),
        name: `User ${i + 1}`,
        email: `user${i + 1}@dropmill.local`,
        role: i % 2 === 0 ? "admin" : "editor",
      })),
      null,
      2,
    );
  } else {
    output = input;
  }

  if (impl === "regex-tester" || impl === "regex-tools") output = regexMatches.join("\n");
  return (
    <div className="space-y-4">
      {(impl === "encoding-converter" || impl === "base64" || impl === "url-encoder" || impl === "html-entities") && (
        <div className="flex flex-wrap gap-1.5">
          {[
            "b64-enc",
            "b64-dec",
            "url-enc",
            "url-dec",
            "hex-enc",
            "hex-dec",
            "binary",
            "morse",
            "rot13",
            "html-enc",
            "html-dec",
            "unicode",
          ].map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setEncMode(m)}
              className={encMode === m ? BTN_PRIMARY : BTN_SECONDARY}
            >
              {m}
            </button>
          ))}
        </div>
      )}

      {(impl === "regex-tester" || impl === "regex-tools") && (
        <div className="grid grid-cols-1 @md:grid-cols-[3fr_1fr] gap-3">
          <SectionCard title="Pattern">
            <input
              value={regexPat}
              onChange={(e) => setRegexPat(e.target.value)}
              className={INPUT_CLS + " font-mono"}
            />
          </SectionCard>
          <SectionCard title="Flags">
            <input
              value={regexFlags}
              onChange={(e) => setRegexFlags(e.target.value)}
              className={INPUT_CLS + " font-mono"}
            />
          </SectionCard>
        </div>
      )}

      <div className="editor-pair">
        <SectionCard title="Source" right={<SourceActions value={input} onChange={setInput} />}>
          <textarea
            aria-label="Source"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className={TEXTAREA_CLS}
          />
        </SectionCard>
        <SectionCard
          title={impl === "regex-tester" ? `Matches (${regexMatches.length})` : "Transformed Output"}
          right={
            <div className="flex gap-2">
              <CopyButton value={impl === "regex-tester" ? regexMatches.join("\n") : output} />
              <DownloadButton
                label="Download"
                onClick={() => downloadBlob(new Blob([output], { type: "text/plain" }), `${meta.id}.txt`)}
              />
            </div>
          }
        >
          {errorMsg || fileError ? (
            <div className="editor-surface text-[var(--ios-red)] font-mono" role="alert">
              {fileError || errorMsg}
            </div>
          ) : (
            <textarea
              readOnly
              aria-label="Transformed output"
              value={impl === "regex-tester" || impl === "regex-tools" ? regexMatches.join("\n") : output}
              className={TEXTAREA_CLS}
            />
          )}
        </SectionCard>
      </div>

      <PipeBar
        targets={[
          { id: "json-formatter", label: "JSON Formatter" },
          { id: "csv-to-json", label: "CSV ↔ JSON" },
          { id: "qr-generator", label: "QR Code" },
        ]}
        onPipe={onPipe}
        getPayload={() => ({ text: output || input })}
      />
    </div>
  );
}
