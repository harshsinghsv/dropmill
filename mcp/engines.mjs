import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { degrees, PDFDocument, rgb, StandardFonts } from "pdf-lib";
import { unzipSync, zipSync } from "fflate";
import * as yaml from "js-yaml";
import QRCode from "qrcode";

function resolveSafe(p) {
  return path.resolve(p);
}

function readTextOrFile(args) {
  if (typeof args.input_text === "string" && args.input_text.length > 0) return args.input_text;
  if (typeof args.input_file === "string" && args.input_file.length > 0) {
    return fs.readFileSync(resolveSafe(args.input_file), "utf8");
  }
  return "";
}

function writeOutOrReturn(outputFile, data, mime = "application/octet-stream", summaryText = "") {
  if (outputFile) {
    const abs = resolveSafe(outputFile);
    fs.mkdirSync(path.dirname(abs), { recursive: true });
    fs.writeFileSync(abs, data);
    return {
      ok: true,
      output_file: abs,
      bytes: data.length,
      mime,
      summary: summaryText || `Wrote ${data.length} bytes to ${abs}`,
    };
  }
  if (typeof data === "string") {
    return { ok: true, output_text: data, summary: summaryText || "Completed locally" };
  }
  return {
    ok: true,
    output_base64: Buffer.from(data).toString("base64"),
    bytes: data.length,
    mime,
    summary: summaryText || `Generated ${data.length} bytes (${mime})`,
  };
}

function inferSchema(val, name = "RecordItem") {
  const sample = Array.isArray(val) ? val[0] ?? {} : val;
  if (!sample || typeof sample !== "object") {
    return { zod: "const Schema = z.unknown();", pydantic: "class Root(BaseModel):\n    pass", sql: "CREATE TABLE root ();" };
  }
  const entries = Object.entries(sample);
  const zodFields = entries.map(([k, v]) => {
    const t = typeof v === "number" ? "z.number()" : typeof v === "boolean" ? "z.boolean()" : Array.isArray(v) ? "z.array(z.unknown())" : typeof v === "object" && v !== null ? "z.record(z.string(), z.unknown())" : "z.string()";
    return `  ${k}: ${t},`;
  });
  const pyFields = entries.map(([k, v]) => {
    const t = typeof v === "number" ? (Number.isInteger(v) ? "int" : "float") : typeof v === "boolean" ? "bool" : Array.isArray(v) ? "list[Any]" : typeof v === "object" && v !== null ? "dict[str, Any]" : "str";
    return `    ${k}: ${t}`;
  });
  const sqlFields = entries.map(([k, v]) => {
    const t = typeof v === "number" ? (Number.isInteger(v) ? "INTEGER" : "DOUBLE PRECISION") : typeof v === "boolean" ? "BOOLEAN" : typeof v === "object" && v !== null ? "JSONB" : "TEXT";
    return `  ${k} ${t}`;
  });
  return {
    zod: `import { z } from "zod";\n\nexport const ${name}Schema = z.object({\n${zodFields.join("\n")}\n});\nexport type ${name} = z.infer<typeof ${name}Schema>;`,
    pydantic: `from pydantic import BaseModel\nfrom typing import Any\n\nclass ${name}(BaseModel):\n${pyFields.join("\n")}`,
    sql: `CREATE TABLE ${name.toLowerCase()}s (\n${sqlFields.join(",\n")}\n);`,
  };
}

function runLocalSql(csvText, query) {
  const lines = csvText.trim().split(/\r?\n/).filter(Boolean);
  if (!lines.length) return { error: "Empty CSV input" };
  const headers = lines[0].split(",").map((h) => h.trim().replace(/^"|"$/g, ""));
  const rows = lines.slice(1).map((line) => {
    const vals = line.split(",").map((v) => v.trim().replace(/^"|"$/g, ""));
    const rec = {};
    headers.forEach((h, i) => {
      const s = vals[i] ?? "";
      rec[h] = s !== "" && !Number.isNaN(Number(s)) ? Number(s) : s;
    });
    return rec;
  });
  const q = String(query || "SELECT * FROM data").trim().replace(/;+$/, "");
  const m = /^select\s+([\s\S]+?)\s+from\s+\w+(?:\s+where\s+([\s\S]+?))?(?:\s+order\s+by\s+([a-zA-Z0-9_."-]+)(?:\s+(asc|desc))?)?(?:\s+limit\s+(\d+))?\s*$/i.exec(q);
  if (!m) return { error: "Invalid SQL query syntax" };
  let filtered = rows;
  if (m[2]) {
    const wm = /^\s*([a-zA-Z0-9_."-]+)\s*(=|!=|>=|<=|>|<)\s*(.+?)\s*$/.exec(m[2]);
    if (wm) {
      const col = wm[1].replace(/^"|"$/g, "");
      const op = wm[2];
      const rhsRaw = wm[3].replace(/^['"]|['"]$/g, "");
      const rhs = !Number.isNaN(Number(rhsRaw)) ? Number(rhsRaw) : rhsRaw;
      filtered = rows.filter((r) => {
        const cell = r[col];
        if (op === "=") return String(cell) === String(rhs);
        if (op === "!=") return String(cell) !== String(rhs);
        if (op === ">") return Number(cell) > Number(rhs);
        if (op === "<") return Number(cell) < Number(rhs);
        if (op === ">=") return Number(cell) >= Number(rhs);
        if (op === "<=") return Number(cell) <= Number(rhs);
        return true;
      });
    }
  }
  if (m[3]) {
    const col = m[3].replace(/^"|"$/g, "");
    const dir = (m[4] || "asc").toLowerCase();
    filtered = [...filtered].sort((a, b) => (dir === "desc" ? Number(b[col]) - Number(a[col]) : Number(a[col]) - Number(b[col])));
  }
  const limit = m[5] ? parseInt(m[5], 10) : 100;
  return { headers, count: filtered.length, rows: filtered.slice(0, limit) };
}

function calcSubnet(cidr) {
  const m = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})\/(\d{1,2})$/.exec(String(cidr).trim());
  if (!m) return null;
  const octets = [Number(m[1]), Number(m[2]), Number(m[3]), Number(m[4])];
  const prefix = Number(m[5]);
  if (octets.some((o) => o > 255) || prefix < 0 || prefix > 32) return null;
  const ip = ((octets[0] << 24) | (octets[1] << 16) | (octets[2] << 8) | octets[3]) >>> 0;
  const mask = prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0;
  const net = (ip & mask) >>> 0;
  const bcast = (net | (~mask >>> 0)) >>> 0;
  const toIp = (n) => [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].join(".");
  const totalHosts = Math.pow(2, 32 - prefix);
  return {
    network: toIp(net),
    broadcast: toIp(bcast),
    netmask: toIp(mask),
    firstHost: prefix >= 31 ? toIp(net) : toIp(net + 1),
    lastHost: prefix >= 31 ? toIp(bcast) : toIp(bcast - 1),
    usableHosts: prefix >= 31 ? totalHosts : Math.max(0, totalHosts - 2),
  };
}

/**
 * Execute any supported Dropmill engine deterministically in Node.
 */
export async function executeDropmillTool(tool, args = {}) {
  const impl = tool.impl;
  const options = { ...(tool.preset ?? {}), ...(args.options ?? {}) };
  const text = readTextOrFile(args);

  // 1. PDF Tools (pdf-lib on local files or text)
  if (impl === "text-to-pdf") {
    const pdf = await PDFDocument.create();
    const font = await pdf.embedFont(StandardFonts.Helvetica);
    const page = pdf.addPage([612, 792]);
    let y = 740;
    for (const line of text.split(/\r?\n/)) {
      if (y < 40) break;
      page.drawText(line.slice(0, 95), { x: 48, y, size: 12, font, color: rgb(0.1, 0.12, 0.16) });
      y -= 18;
    }
    const bytes = await pdf.save();
    return writeOutOrReturn(args.output_file, Buffer.from(bytes), "application/pdf", `Generated PDF (${bytes.length} bytes)`);
  }

  if (impl === "pdf-merge") {
    const inputs = Array.isArray(args.input_files) && args.input_files.length ? args.input_files : args.input_file ? [args.input_file] : [];
    if (!inputs.length) return { ok: false, error: "Provide input_files: string[] for pdf-merge" };
    const merged = await PDFDocument.create();
    for (const f of inputs) {
      const src = await PDFDocument.load(fs.readFileSync(resolveSafe(f)));
      const copied = await merged.copyPages(src, src.getPageIndices());
      copied.forEach((p) => merged.addPage(p));
    }
    const bytes = await merged.save();
    return writeOutOrReturn(args.output_file, Buffer.from(bytes), "application/pdf", `Merged ${inputs.length} PDFs (${merged.getPageCount()} pages total)`);
  }

  if (impl === "images-to-pdf") {
    const inputs = Array.isArray(args.input_files) && args.input_files.length ? args.input_files : args.input_file ? [args.input_file] : [];
    if (!inputs.length) return { ok: false, error: "Provide input_files: string[] for images-to-pdf" };
    const pdf = await PDFDocument.create();
    for (const f of inputs) {
      const buf = fs.readFileSync(resolveSafe(f));
      const img = f.toLowerCase().endsWith(".png") ? await pdf.embedPng(buf) : await pdf.embedJpg(buf);
      const page = pdf.addPage([img.width, img.height]);
      page.drawImage(img, { x: 0, y: 0, width: img.width, height: img.height });
    }
    const bytes = await pdf.save();
    return writeOutOrReturn(args.output_file, Buffer.from(bytes), "application/pdf", `Created PDF from ${inputs.length} image(s)`);
  }

  if (["pdf-split", "pdf-rotate", "pdf-watermark", "pdf-stamp", "pdf-page-numbers", "pdf-inspector", "pdf-structure"].includes(impl)) {
    if (!args.input_file) return { ok: false, error: `Provide input_file for ${tool.id}` };
    const src = await PDFDocument.load(fs.readFileSync(resolveSafe(args.input_file)));
    if (impl === "pdf-inspector" || impl === "pdf-structure") {
      return {
        ok: true,
        output_text: JSON.stringify({
          pageCount: src.getPageCount(),
          title: src.getTitle() ?? null,
          author: src.getAuthor() ?? null,
          creator: src.getCreator() ?? null,
          pages: src.getPages().map((p, i) => ({ page: i + 1, ...p.getSize() })),
        }, null, 2),
      };
    }
    if (impl === "pdf-split") {
      const range = String(options.pages || "1");
      const indices = range.split(",").map((n) => parseInt(n.trim(), 10) - 1).filter((i) => i >= 0 && i < src.getPageCount());
      const out = await PDFDocument.create();
      const copied = await out.copyPages(src, indices.length ? indices : [0]);
      copied.forEach((p) => out.addPage(p));
      const bytes = await out.save();
      return writeOutOrReturn(args.output_file, Buffer.from(bytes), "application/pdf", `Split ${out.getPageCount()} pages`);
    }
    if (impl === "pdf-rotate") {
      const deg = Number(options.angle || 90);
      src.getPages().forEach((p) => p.setRotation(degrees(deg)));
      return writeOutOrReturn(args.output_file, Buffer.from(await src.save()), "application/pdf", `Rotated ${src.getPageCount()} pages by ${deg}°`);
    }
    if (impl === "pdf-watermark" || impl === "pdf-stamp") {
      const wm = String(options.text || "CONFIDENTIAL");
      const font = await src.embedFont(StandardFonts.HelveticaBold);
      src.getPages().forEach((p) => {
        const { width, height } = p.getSize();
        p.drawText(wm, { x: width / 4, y: height / 2, size: 36, font, color: rgb(0.85, 0.15, 0.2), opacity: 0.3, rotate: degrees(35) });
      });
      return writeOutOrReturn(args.output_file, Buffer.from(await src.save()), "application/pdf", `Applied watermark "${wm}"`);
    }
    if (impl === "pdf-page-numbers") {
      const font = await src.embedFont(StandardFonts.Helvetica);
      src.getPages().forEach((p, idx) => p.drawText(`Page ${idx + 1} / ${src.getPageCount()}`, { x: 24, y: 18, size: 10, font, color: rgb(0.3, 0.3, 0.35) }));
      return writeOutOrReturn(args.output_file, Buffer.from(await src.save()), "application/pdf", `Numbered ${src.getPageCount()} pages`);
    }
  }

  // 2. Files & Archives (fflate)
  if (impl === "zip-tool") {
    const inputs = Array.isArray(args.input_files) && args.input_files.length ? args.input_files : args.input_file ? [args.input_file] : [];
    if (!inputs.length) return { ok: false, error: "Provide input_files: string[] for zip-tool" };
    if (inputs.length === 1 && inputs[0].toLowerCase().endsWith(".zip") && options.mode === "list") {
      const entries = unzipSync(fs.readFileSync(resolveSafe(inputs[0])));
      return { ok: true, output_text: JSON.stringify(Object.entries(entries).map(([name, u8]) => ({ name, bytes: u8.length })), null, 2) };
    }
    const map = {};
    for (const f of inputs) map[path.basename(f)] = new Uint8Array(fs.readFileSync(resolveSafe(f)));
    const zipped = zipSync(map);
    return writeOutOrReturn(args.output_file, Buffer.from(zipped), "application/zip", `Zipped ${inputs.length} file(s) (${zipped.length} bytes)`);
  }

  if (impl === "file-inspector" || impl === "duplicate-files") {
    const inputs = Array.isArray(args.input_files) && args.input_files.length ? args.input_files : args.input_file ? [args.input_file] : [];
    if (!inputs.length) return { ok: false, error: "Provide input_file or input_files" };
    const seen = new Set();
    const out = inputs.map((f) => {
      const buf = fs.readFileSync(resolveSafe(f));
      const sha256 = crypto.createHash("sha256").update(buf).digest("hex");
      const dup = seen.has(sha256);
      seen.add(sha256);
      return { file: path.basename(f), bytes: buf.length, sha256, duplicate: dup };
    });
    return { ok: true, output_text: JSON.stringify(out, null, 2) };
  }

  // 3. Data & Formatters & Schema Inference
  if (impl === "json-studio" || impl === "json-transform") {
    const obj = JSON.parse(text);
    const out = tool.id.includes("minify") ? JSON.stringify(obj) : JSON.stringify(obj, null, 2);
    return writeOutOrReturn(args.output_file, out, "application/json");
  }

  if (impl === "json-to-schema") {
    const obj = JSON.parse(text);
    const target = String(options.target || "all");
    const schemas = inferSchema(obj, String(options.name || "RecordItem"));
    const out = target === "zod" ? schemas.zod : target === "pydantic" ? schemas.pydantic : target === "sql" ? schemas.sql : JSON.stringify(schemas, null, 2);
    return writeOutOrReturn(args.output_file, out, "text/plain");
  }

  if (impl === "yaml-formatter") {
    const parsed = yaml.load(text);
    const out = tool.id.includes("to-json") ? JSON.stringify(parsed, null, 2) : yaml.dump(parsed, { indent: 2 });
    return writeOutOrReturn(args.output_file, out, "text/plain");
  }

  if (impl === "json-csv" || impl === "csv-studio" || impl === "csv-convert") {
    if (text.trim().startsWith("[") || text.trim().startsWith("{")) {
      const arr = JSON.parse(text);
      const rows = Array.isArray(arr) ? arr : [arr];
      const keys = Array.from(new Set(rows.flatMap((r) => Object.keys(r))));
      const csv = [keys.join(","), ...rows.map((r) => keys.map((k) => JSON.stringify(r[k] ?? "")).join(","))].join("\n");
      return writeOutOrReturn(args.output_file, csv, "text/csv");
    }
    const lines = text.trim().split(/\r?\n/).filter(Boolean);
    const headers = lines[0].split(",").map((h) => h.trim().replace(/^"|"$/g, ""));
    const rows = lines.slice(1).map((line) => {
      const vals = line.split(",").map((v) => v.trim().replace(/^"|"$/g, ""));
      const rec = {};
      headers.forEach((h, i) => (rec[h] = vals[i] ?? ""));
      return rec;
    });
    return writeOutOrReturn(args.output_file, JSON.stringify(rows, null, 2), "application/json");
  }

  if (impl === "sql-tools") {
    return { ok: true, output_text: JSON.stringify(runLocalSql(text, options.query), null, 2) };
  }

  // 4. Text, Encoding, Cryptography, IDs & Calculators
  if (impl === "hash-generator") {
    const buf = args.input_file && !args.input_text ? fs.readFileSync(resolveSafe(args.input_file)) : Buffer.from(text, "utf8");
    return {
      ok: true,
      output_text: JSON.stringify({
        sha256: crypto.createHash("sha256").update(buf).digest("hex"),
        sha512: crypto.createHash("sha512").update(buf).digest("hex"),
        md5: crypto.createHash("md5").update(buf).digest("hex"),
      }, null, 2),
    };
  }

  if (impl === "uuid-generator") {
    const count = Math.min(50, Math.max(1, Number(options.count || 5)));
    return { ok: true, output_text: Array.from({ length: count }, () => crypto.randomUUID()).join("\n") };
  }

  if (impl === "password-generator") {
    const len = Math.min(128, Math.max(8, Number(options.length || 24)));
    const chars = "abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789!@#$%^&*_-";
    const bytes = crypto.randomBytes(len);
    return { ok: true, output_text: Array.from(bytes, (b) => chars[b % chars.length]).join("") };
  }

  if (impl === "jwt-decoder") {
    const [h, p] = text.trim().split(".");
    const dec = (seg) => seg ? JSON.parse(Buffer.from(seg.replace(/-/g, "+").replace(/_/g, "/"), "base64").toString("utf8")) : null;
    return { ok: true, output_text: JSON.stringify({ header: dec(h), payload: dec(p) }, null, 2) };
  }

  if (impl === "base64" || impl === "encoding-converter") {
    const mode = String(options.mode || (tool.id.includes("decode") ? "b64-dec" : "b64-enc"));
    if (mode === "b64-dec" || tool.id.includes("decode")) {
      return { ok: true, output_text: Buffer.from(text.trim(), "base64").toString("utf8") };
    }
    return { ok: true, output_text: Buffer.from(text, "utf8").toString("base64") };
  }

  if (impl === "url-encoder" || impl === "url-tools") {
    return { ok: true, output_text: tool.id.includes("decode") ? decodeURIComponent(text) : encodeURIComponent(text) };
  }

  if (impl === "text-redactor") {
    const redacted = text
      .replace(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g, "[REDACTED_EMAIL]")
      .replace(/(?:\+?\d{1,3}[\s.-]?)?(?:\(\d{3}\)|\d{3})[\s.-]?\d{3}[\s.-]?\d{4}/g, "[REDACTED_PHONE]")
      .replace(/\b(?:\d[ -]*?){13,19}\b/g, "[REDACTED_CARD]")
      .replace(/\b(?:\d{1,3}\.){3}\d{1,3}\b/g, "[REDACTED_IP]");
    return writeOutOrReturn(args.output_file, redacted, "text/plain");
  }

  if (impl === "text-analyzer" || tool.id === "word-counter") {
    const words = text.trim() ? text.trim().split(/\s+/).length : 0;
    return { ok: true, output_text: JSON.stringify({ words, chars: text.length, lines: text ? text.split(/\r?\n/).length : 0 }, null, 2) };
  }

  if (impl === "slug-generator") {
    return { ok: true, output_text: text.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") };
  }

  if (impl === "network-tools") {
    return { ok: true, output_text: JSON.stringify(calcSubnet(text || String(options.cidr || "192.168.1.0/24")), null, 2) };
  }

  if (impl === "qr-generator") {
    if (args.output_file) {
      const abs = resolveSafe(args.output_file);
      fs.mkdirSync(path.dirname(abs), { recursive: true });
      await QRCode.toFile(abs, text || "https://dropmill.local");
      return { ok: true, output_file: abs, summary: `Saved QR code image to ${abs}` };
    }
    const svg = await QRCode.toString(text || "https://dropmill.local", { type: "svg" });
    return { ok: true, output_text: svg };
  }

  // Fallback for interactive browser-only GUI tools (Canvas, Webcam, Whiteboard, Live Visual Editors)
  const webUrl = `http://localhost:4173/#tool=${encodeURIComponent(tool.id)}${
    args.options ? `&preset=${encodeURIComponent(JSON.stringify(args.options))}` : ""
  }`;
  return {
    ok: true,
    mode: "interactive_browser_handoff",
    tool_id: tool.id,
    web_url: webUrl,
    output_text: `Tool "${tool.name}" (${tool.id}) is a browser visual studio. Open or share this preconfigured Dropmill URL: ${webUrl}`,
  };
}
