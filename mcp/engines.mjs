// File, PDF and crypto tools, plus the dispatcher the MCP server calls.
// Every tool id has its own handler. A tool without one is reported as "not run", never approximated.
import crypto from "node:crypto";
import fs from "node:fs";
import { createRequire } from "node:module";
import os from "node:os";
import path from "node:path";
import { unzipSync, zipSync } from "fflate";
import QRCode from "qrcode";
import { IMAGE_TOOLS } from "./image-engines.mjs";
import { PDF_TOOLS } from "./pdf-engines.mjs";
import { securityTools } from "./pdf-security.mjs";
import { RANDOM_TOOLS } from "./random-engines.mjs";
import { TEXT_TOOLS, wantsDecode } from "./text-engines.mjs";

const PDF = "application/pdf";
const text = (value, summary) => ({ text: value, summary });
const json = (value, summary) => text(JSON.stringify(value, null, 2), summary);
const binary = (bytes, mime, summary) => ({ bytes: Buffer.from(bytes), mime, summary });
const fail = (message) => {
  throw new Error(message);
};

function read(file) {
  const abs = path.resolve(file);
  if (!fs.existsSync(abs)) fail(`File not found: ${abs}`);
  if (!fs.statSync(abs).isFile()) fail(`Not a file: ${abs}`);
  return fs.readFileSync(abs);
}
function filesOf(args, min = 1) {
  const list = Array.isArray(args.input_files) && args.input_files.length ? args.input_files : args.input_file ? [args.input_file] : [];
  return list.length >= min ? list : fail(min > 1 ? `Provide at least ${min} paths in input_files.` : "Provide input_file.");
}
function textOf(args) {
  if (typeof args.input_text === "string") return args.input_text;
  if (!args.input_file) return "";
  const bytes = read(args.input_file);
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    return fail(`${path.basename(args.input_file)} is not a UTF-8 text file.`);
  }
}

// ---------- Files ----------
const SIGNATURES = [
  ["89504e470d0a1a0a", 0, "PNG image", "image/png"],
  ["ffd8ff", 0, "JPEG image", "image/jpeg"],
  ["47494638", 0, "GIF image", "image/gif"],
  ["57454250", 8, "WebP image", "image/webp"],
  ["57415645", 8, "WAV audio", "audio/wav"],
  ["424d", 0, "BMP image", "image/bmp"],
  ["255044462d", 0, "PDF document", PDF],
  ["504b0304", 0, "ZIP archive (also DOCX, XLSX, PPTX, JAR, APK)", "application/zip"],
  ["504b0506", 0, "Empty ZIP archive", "application/zip"],
  ["1f8b", 0, "GZIP archive", "application/gzip"],
  ["377abcaf271c", 0, "7-Zip archive", "application/x-7z-compressed"],
  ["526172211a07", 0, "RAR archive", "application/vnd.rar"],
  ["494433", 0, "MP3 audio", "audio/mpeg"],
  ["664c6143", 0, "FLAC audio", "audio/flac"],
  ["4f676753", 0, "Ogg media", "application/ogg"],
  ["1a45dfa3", 0, "Matroska or WebM video", "video/x-matroska"],
  ["774f4632", 0, "WOFF2 font", "font/woff2"],
  ["774f4646", 0, "WOFF font", "font/woff"],
  ["4d5a", 0, "Windows program", "application/vnd.microsoft.portable-executable"],
  ["7f454c46", 0, "Linux program (ELF)", "application/x-elf"],
  ["53514c69746520666f726d6174203300", 0, "SQLite database", "application/vnd.sqlite3"],
];
function sniff(buf) {
  if (buf.subarray(4, 8).toString("latin1") === "ftyp") {
    const brand = buf.subarray(8, 12).toString("latin1");
    if (/^avi[fs]$/.test(brand)) return { type: "AVIF image", mime: "image/avif" };
    if (/^(hei[cx]|mif1|msf1)$/.test(brand)) return { type: "HEIC image", mime: "image/heic" };
    if (/^M4[AB] $/.test(brand)) return { type: "M4A audio", mime: "audio/mp4" };
    return brand === "qt  " ? { type: "QuickTime video", mime: "video/quicktime" } : { type: "MP4 video", mime: "video/mp4" };
  }
  const hit = SIGNATURES.find(([hex, at]) => buf.subarray(at, at + hex.length / 2).toString("hex") === hex);
  if (hit) return { type: hit[2], mime: hit[3] };
  if (!buf.length) return { type: "Empty file", mime: "application/x-empty" };
  try {
    const s = new TextDecoder("utf-8", { fatal: true }).decode(buf);
    if (/[\0-\x08\x0e-\x1a]/.test(s)) throw 0;
    if (/^\s*(<\?xml[\s\S]*?\?>\s*)?(<!--[\s\S]*?-->\s*)*<svg[\s>]/i.test(s)) return { type: "SVG image", mime: "image/svg+xml" };
    return { type: "UTF-8 text", mime: "text/plain" };
  } catch {
    return { type: "Unknown binary data", mime: "application/octet-stream" };
  }
}
const digest = (algorithm, buf) => crypto.createHash(algorithm).update(buf).digest("hex");
const hashes = (buf) => ({ md5: digest("md5", buf), sha1: digest("sha1", buf), sha256: digest("sha256", buf), sha512: digest("sha512", buf) });

function createZip(args) {
  const files = filesOf(args);
  const entries = {};
  for (const f of files) {
    const { name, ext } = path.parse(f);
    let entry = name + ext;
    for (let n = 2; Object.hasOwn(entries, entry); n++) entry = `${name} (${n})${ext}`;
    entries[entry] = new Uint8Array(read(f));
  }
  return binary(zipSync(entries), "application/zip", `Zipped ${files.length} file(s): ${Object.keys(entries).join(", ")}`);
}
function openZip(args, o) {
  const file = filesOf(args)[0];
  let entries;
  try {
    entries = unzipSync(new Uint8Array(read(file)));
  } catch (e) {
    fail(e.message.startsWith("File not found") ? e.message : `${path.basename(file)} is not a readable ZIP file.`);
  }
  if (o.entry === undefined)
    return json(Object.entries(entries).filter(([n]) => !n.endsWith("/")).map(([name, u8]) => ({ name, bytes: u8.length })), "To extract one file, set options.entry and output_file.");
  if (!Object.hasOwn(entries, o.entry)) fail(`"${o.entry}" is not in this ZIP.`);
  return binary(entries[o.entry], "application/octet-stream", `Extracted ${o.entry}`);
}

// ---------- QR codes ----------
async function qr(value, args) {
  if (!value) fail("Provide the QR code content in input_text.");
  if (!args.output_file || /\.svg$/i.test(args.output_file)) return text(await QRCode.toString(value, { type: "svg" }), "SVG QR code");
  if (!/\.png$/i.test(args.output_file)) fail("output_file must end in .png or .svg.");
  return binary(await QRCode.toBuffer(value, { width: 512 }), "image/png", "PNG QR code");
}

function base64(args, o) {
  if (wantsDecode(o)) {
    const s = textOf(args).trim().replace(/^data:[^,]*;base64,/, "").replace(/\s/g, "").replace(/-/g, "+").replace(/_/g, "/");
    if (!s || !/^[A-Za-z0-9+/]+={0,2}$/.test(s) || s.replace(/=+$/, "").length % 4 === 1) fail("That is not valid Base64.");
    const bytes = Buffer.from(s, "base64");
    if (args.output_file) return binary(bytes, sniff(bytes).mime, `Decoded ${bytes.length} bytes`);
    try {
      return text(new TextDecoder("utf-8", { fatal: true }).decode(bytes));
    } catch {
      return fail("The decoded data is not text. Set output_file to save it.");
    }
  }
  const bytes = typeof args.input_text === "string" ? Buffer.from(args.input_text) : read(filesOf(args)[0]);
  return text(bytes.toString("base64"));
}

const cryptoHash = (args) => json(hashes(typeof args.input_text === "string" ? Buffer.from(args.input_text) : read(filesOf(args)[0])));

/** tool id -> (args, options) => result */
const fromPaths = (run) => (args, o) => {
  const paths = args.input_files?.length ? args.input_files : args.input_file ? [args.input_file] : [];
  return run({ files: paths.map((f) => ({ name: path.basename(f), bytes: new Uint8Array(read(f)) })), out: args.output_file }, o);
};
let qpdf;
const SECURITY_TOOLS = securityTools(async () => {
  if (!qpdf) {
    const require = createRequire(import.meta.url);
    qpdf = { createModule: require("@neslinesli93/qpdf-wasm"), options: { wasmBinary: fs.readFileSync(require.resolve("@neslinesli93/qpdf-wasm/dist/qpdf.wasm")) } };
  }
  return qpdf;
});
const FILE_TOOLS = {
  ...Object.fromEntries(Object.entries(SECURITY_TOOLS).map(([id, run]) => [id, fromPaths(run)])),
  ...Object.fromEntries(Object.entries(IMAGE_TOOLS).map(([id, run]) => [id, fromPaths(run)])),
  ...Object.fromEntries(Object.entries(PDF_TOOLS).map(([id, run]) => [id, fromPaths(run)])),
  "text-to-pdf": (args, o) => PDF_TOOLS["text-to-pdf"]({ files: [], text: textOf(args) }, o),
  "markdown-to-pdf": (args, o) => PDF_TOOLS["markdown-to-pdf"]({ files: [], text: textOf(args) }, o),
  ...RANDOM_TOOLS,
  "zip-create": createZip,
  "zip-tool": (args, o) => {
    const files = filesOf(args);
    return files.length === 1 && sniff(read(files[0])).mime === "application/zip" && !/\.(docx|xlsx|pptx)$/i.test(files[0]) ? openZip(args, o) : createZip(args);
  },
  "zip-browser": openZip,
  "file-inspector": (args) =>
    json(
      filesOf(args).map((f) => {
        const buf = read(f);
        return { file: path.basename(f), bytes: buf.length, ...sniff(buf), modified: fs.statSync(path.resolve(f)).mtime.toISOString(), sha256: digest("sha256", buf), firstBytes: buf.subarray(0, 32).toString("hex").replace(/..(?=.)/g, "$& ") };
      }),
    ),
  "file-type-detector": (args) => json(filesOf(args).map((f) => ({ file: path.basename(f), ...sniff(read(f)) }))),
  "duplicate-files": (args) => {
    const files = filesOf(args, 2);
    const groups = Map.groupBy ? Map.groupBy(files, (f) => digest("sha256", read(f))) : files.reduce((m, f) => m.set(digest("sha256", read(f)), [...(m.get(digest("sha256", read(f))) ?? []), f]), new Map());
    const same = [...groups].filter(([, g]) => g.length > 1).map(([sha256, g]) => ({ sha256, files: g }));
    return json({ checked: files.length, duplicateGroups: same });
  },
  "hash-generator": cryptoHash,
  "file-hash": (args) => json(filesOf(args).map((f) => ({ file: path.basename(f), ...hashes(read(f)) }))),
  base64,
  "base64-decode": base64,
  "image-to-base64": (args) => {
    const bytes = read(filesOf(args)[0]);
    const { mime } = sniff(bytes);
    if (!mime.startsWith("image/")) fail("That file is not an image.");
    return text(`data:${mime};base64,${bytes.toString("base64")}`);
  },
  "qr-generator": (args) => qr(textOf(args), args),
  "wifi-qr": (args, o) => {
    if (!o.ssid) fail("Set options.ssid, and options.password unless the network is open.");
    const esc = (s) => String(s).replace(/[\\;,:"]/g, "\\$&");
    const security = String(o.security ?? (o.password ? "WPA" : "nopass"));
    if (!["WPA", "WEP", "nopass"].includes(security)) fail("options.security must be WPA, WEP or nopass.");
    return qr(`WIFI:T:${security};S:${esc(o.ssid)};${o.password ? `P:${esc(o.password)};` : ""}${o.hidden ? "H:true;" : ""};`, args);
  },
  "vcard-qr": (args, o) => {
    if (!o.name) fail("Set options.name, and optionally phone, email, company, title and url.");
    const esc = (s) => String(s).replace(/\r?\n/g, "\\n").replace(/[\\;,](?!n)/g, "\\$&");
    const [first, ...rest] = String(o.name).trim().split(/\s+/);
    const fields = [["ORG", o.company], ["TITLE", o.title], ["TEL", o.phone], ["EMAIL", o.email], ["URL", o.url]].filter(([, v]) => v);
    return qr(["BEGIN:VCARD", "VERSION:3.0", `N:${esc(rest.join(" "))};${esc(first)};;;`, `FN:${esc(o.name)}`, ...fields.map(([k, v]) => `${k}:${esc(v)}`), "END:VCARD"].join("\r\n"), args);
  },
};

/** True when this server can run the tool itself, rather than pointing to the browser app. */
export const runsHere = (id) => Object.hasOwn(FILE_TOOLS, id) || Object.hasOwn(TEXT_TOOLS, id);
export const HANDLED_IDS = [...Object.keys(FILE_TOOLS), ...Object.keys(TEXT_TOOLS)];

const APP_URL = (process.env.DROPMILL_URL ?? "https://dropmill.cv").replace(/\/+$/, "");

async function runTool(tool, args) {
  // The preset describes the web page's starting view. Only the encode/decode direction applies here.
  const given = args.options ?? {};
  const options = tool.preset?.dir && given.dir === undefined && given.mode === undefined ? { ...given, dir: tool.preset.dir } : given;
  if (Object.hasOwn(FILE_TOOLS, tool.id)) return FILE_TOOLS[tool.id](args, options);
  return TEXT_TOOLS[tool.id](textOf(args), options);
}

/** Run one tool. Always resolves; problems come back as { ok: false, error }. */
export async function executeDropmillTool(tool, args = {}) {
  if (!runsHere(tool.id)) {
    const web_url = `${APP_URL}/#tool=${encodeURIComponent(tool.id)}`;
    return {
      ok: true,
      mode: "interactive_browser_handoff",
      tool_id: tool.id,
      web_url,
      output_text: `NOT RUN. "${tool.name}" (${tool.id}) only works in the Dropmill browser app, so nothing was processed. Ask the user to open ${web_url}.`,
    };
  }
  try {
    const result = await runTool(tool, args);
    const data = result.bytes ?? result.text;
    if (args.output_file) {
      const abs = path.resolve(args.output_file);
      fs.mkdirSync(path.dirname(abs), { recursive: true });
      fs.writeFileSync(abs, data);
      return { ok: true, output_file: abs, bytes: Buffer.byteLength(data), ...(result.mime ? { mime: result.mime } : {}), summary: result.summary ?? "Completed locally" };
    }
    if (result.bytes) return { ok: true, output_base64: Buffer.from(result.bytes).toString("base64"), bytes: result.bytes.length, mime: result.mime, summary: result.summary };
    return { ok: true, output_text: result.text, ...(result.summary ? { summary: result.summary } : {}) };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : String(e) };
  }
}

const EXTENSIONS = { [PDF]: ".pdf", "application/zip": ".zip", "image/png": ".png", "image/jpeg": ".jpg", "image/webp": ".webp", "image/avif": ".avif" };

/** Run tools in order, passing each result to the next. Stops at the first step that fails or cannot run here. */
export async function executePipeline(steps, args = {}) {
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), "dropmill-"));
  try {
    let input = { input_text: args.input_text, input_file: args.input_file, input_files: args.input_files };
    const log = [];
    for (const [i, { tool, options }] of steps.entries()) {
      const label = `Step ${i + 1} (${tool.id})`;
      if (!runsHere(tool.id)) return { ok: false, error: `${label} only works in the browser app. No output was produced.` };
      const last = i === steps.length - 1;
      const res = await executeDropmillTool(tool, { ...input, options, output_file: last ? args.output_file : undefined });
      if (!res.ok) return { ok: false, error: `${label} failed: ${res.error}` };
      log.push(`${tool.id}: ${res.summary ?? "ok"}`);
      if (last) {
        const { ok, summary, ...output } = res;
        return { ok: true, log, ...output };
      }
      const next = steps[i + 1].tool.id;
      if (res.output_base64 !== undefined || Object.hasOwn(FILE_TOOLS, next)) {
        // Files continue as files. Text also gets one, for a next step such as zip-create that reads files.
        const file = path.join(temp, `${i + 1}-${tool.id}${EXTENSIONS[res.mime] ?? (res.output_base64 === undefined ? ".txt" : ".bin")}`);
        fs.writeFileSync(file, res.output_base64 === undefined ? res.output_text : Buffer.from(res.output_base64, "base64"));
        input = { input_file: file, input_files: [file] };
      } else input = { input_text: res.output_text };
    }
  } finally {
    fs.rmSync(temp, { recursive: true, force: true });
  }
}
