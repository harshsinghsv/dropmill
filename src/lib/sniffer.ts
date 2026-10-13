export type FileKind =
  | "image"
  | "svg"
  | "pdf"
  | "csv"
  | "json"
  | "zip"
  | "markdown"
  | "text"
  | "sql"
  | "yaml"
  | "xml"
  | "html"
  | "audio"
  | "video"
  | "font"
  | "unknown";

export interface DetectedFile {
  file: File;
  kind: FileKind;
  mime: string;
  format: string;
  /** Quick local inspection metadata (image dimensions, EXIF marker, CSV shape, etc.) */
  meta: {
    width?: number;
    height?: number;
    hasExif?: boolean;
    lineCount?: number;
    columnCount?: number;
    textPreview?: string;
    pdfVersion?: string;
  };
}

function matchBytes(buf: Uint8Array, sig: number[], offset = 0): boolean {
  if (buf.length < offset + sig.length) return false;
  for (let i = 0; i < sig.length; i++) {
    if (buf[offset + i] !== sig[i]) return false;
  }
  return true;
}

function ascii(buf: Uint8Array, start: number, end: number): string {
  let s = "";
  for (let i = start; i < Math.min(end, buf.length); i++) s += String.fromCharCode(buf[i]);
  return s;
}

export function sniffBinarySignature(buf: Uint8Array): { kind: FileKind; mime: string; format: string; hasExif?: boolean; pdfVersion?: string } | null {
  if (matchBytes(buf, [137, 80, 78, 71, 13, 10, 26, 10])) return { kind: "image", mime: "image/png", format: "PNG" };
  if (matchBytes(buf, [255, 216, 255])) {
    const hasExif = ascii(buf, 0, buf.length).includes("Exif");
    return { kind: "image", mime: "image/jpeg", format: "JPEG", hasExif };
  }
  if (ascii(buf, 0, 6) === "GIF87a" || ascii(buf, 0, 6) === "GIF89a") return { kind: "image", mime: "image/gif", format: "GIF" };
  if (ascii(buf, 0, 4) === "RIFF" && ascii(buf, 8, 12) === "WEBP") return { kind: "image", mime: "image/webp", format: "WebP" };
  if (ascii(buf, 4, 8) === "ftyp") {
    const brand = ascii(buf, 8, 12);
    if (brand === "avif" || brand === "avis") return { kind: "image", mime: "image/avif", format: "AVIF" };
    if (["heic", "heix", "mif1", "msf1", "hevc"].includes(brand)) return { kind: "image", mime: "image/heic", format: "HEIC" };
    if (/^(M4A |M4B )/.test(brand)) return { kind: "audio", mime: "audio/mp4", format: "M4A" };
    if (brand === "qt  ") return { kind: "video", mime: "video/quicktime", format: "QuickTime" };
    return { kind: "video", mime: "video/mp4", format: "MP4" };
  }
  if (matchBytes(buf, [66, 77])) return { kind: "image", mime: "image/bmp", format: "BMP" };
  if (matchBytes(buf, [0, 0, 1, 0])) return { kind: "image", mime: "image/x-icon", format: "ICO" };
  if (ascii(buf, 0, 5) === "%PDF-") {
    const pdfVersion = ascii(buf, 5, 8).replace(/[^\d.]/g, "") || "1.x";
    return { kind: "pdf", mime: "application/pdf", format: `PDF ${pdfVersion}`, pdfVersion };
  }
  if (matchBytes(buf, [80, 75, 3, 4]) || matchBytes(buf, [80, 75, 5, 6])) return { kind: "zip", mime: "application/zip", format: "ZIP" };
  if (ascii(buf, 0, 4) === "wOFF") return { kind: "font", mime: "font/woff", format: "WOFF" };
  if (ascii(buf, 0, 4) === "wOF2") return { kind: "font", mime: "font/woff2", format: "WOFF2" };
  if (ascii(buf, 0, 4) === "OTTO") return { kind: "font", mime: "font/otf", format: "OpenType" };
  if (ascii(buf, 0, 3) === "ID3" || (buf[0] === 255 && (buf[1] & 224) === 224 && (buf[1] & 6) !== 0)) return { kind: "audio", mime: "audio/mpeg", format: "MP3" };
  if (ascii(buf, 0, 4) === "RIFF" && ascii(buf, 8, 12) === "WAVE") return { kind: "audio", mime: "audio/wav", format: "WAV" };
  if (ascii(buf, 0, 4) === "fLaC") return { kind: "audio", mime: "audio/flac", format: "FLAC" };
  if (ascii(buf, 0, 4) === "OggS") return { kind: "audio", mime: "audio/ogg", format: "Ogg" };
  if (matchBytes(buf, [26, 69, 223, 163])) return { kind: "video", mime: "video/webm", format: "WebM / MKV" };
  return null;
}

export function classifyText(text: string, ext = ""): FileKind {
  const trimmed = text.trimStart();
  if (ext === "svg" || /^(<\?xml[^>]*>\s*)?(<!--[\s\S]*?-->\s*)*(<!DOCTYPE svg[^>]*>\s*)?<svg[\s>]/i.test(trimmed)) return "svg";
  if (ext === "json" || ext === "geojson" || ext === "jsonl") return "json";
  if (ext === "csv" || ext === "tsv") return "csv";
  if (ext === "md" || ext === "markdown" || ext === "mdx") return "markdown";
  if (ext === "sql") return "sql";
  if (ext === "yaml" || ext === "yml") return "yaml";
  if (ext === "html" || ext === "htm" || /^<!doctype html/i.test(trimmed) || /^<html[\s>]/i.test(trimmed)) return "html";
  if (["xml", "rss", "atom", "plist"].includes(ext) || /^<\?xml\s/.test(trimmed)) return "xml";
  if (/^[{[]/.test(trimmed)) {
    try {
      JSON.parse(text);
      return "json";
    } catch {
      if (/^[{[]\s*["{[\]}\d\-tfn]/.test(trimmed)) return "json";
    }
  }
  if (/^\s*(select|insert|update|delete|create|alter|with|drop)\s/i.test(trimmed)) return "sql";
  const lines = trimmed.split(/\r?\n/, 8).filter(Boolean);
  if (lines.length >= 2) {
    for (const delim of [",", "\t", ";", "|"]) {
      const counts = lines.map((l) => l.split(delim).length - 1);
      if (counts[0] > 0 && counts.every((c) => c === counts[0])) return "csv";
    }
  }
  if (/^#{1,6}\s|\n#{1,6}\s|\n[-*]\s|\[[^\]]+\]\([^)]+\)/.test(trimmed)) return "markdown";
  return "text";
}

function isLikelyText(buf: Uint8Array): boolean {
  if (buf.length === 0) return true;
  let ctrl = 0;
  for (let i = 0; i < buf.length; i++) {
    const b = buf[i];
    if (b === 0) return false;
    if (b < 9 || (b > 13 && b < 32)) ctrl++;
  }
  return ctrl / buf.length < 0.02;
}

async function readImageDimensions(file: File): Promise<{ width: number; height: number } | undefined> {
  if (typeof createImageBitmap !== "function") return undefined;
  try {
    const bmp = await createImageBitmap(file);
    const dims = { width: bmp.width, height: bmp.height };
    bmp.close();
    return dims;
  } catch {
    return undefined;
  }
}

export async function detectFile(file: File): Promise<DetectedFile> {
  const head = new Uint8Array(await file.slice(0, 4096).arrayBuffer());
  const dot = file.name.lastIndexOf(".");
  const ext = dot >= 0 ? file.name.slice(dot + 1).toLowerCase() : "";
  const bin = sniffBinarySignature(head);

  if (bin) {
    const meta: DetectedFile["meta"] = {};
    if (bin.hasExif !== undefined) meta.hasExif = bin.hasExif;
    if (bin.pdfVersion) meta.pdfVersion = bin.pdfVersion;
    if (bin.kind === "image") {
      const dims = await readImageDimensions(file);
      if (dims) {
        meta.width = dims.width;
        meta.height = dims.height;
      }
    }
    return { file, kind: bin.kind, mime: file.type || bin.mime, format: bin.format, meta };
  }

  if (isLikelyText(head)) {
    const textSample = new TextDecoder("utf-8", { fatal: false }).decode(head);
    const kind = classifyText(textSample, ext);
    const lines = textSample.split(/\r?\n/);
    const meta: DetectedFile["meta"] = {
      lineCount: lines.length,
      textPreview: textSample.slice(0, 220),
    };
    if (kind === "csv") {
      const first = lines[0] || "";
      meta.columnCount = first.split(/[,\t;|]/).length;
    }
    const mimeMap: Partial<Record<FileKind, string>> = {
      svg: "image/svg+xml",
      json: "application/json",
      csv: ext === "tsv" ? "text/tab-separated-values" : "text/csv",
      markdown: "text/markdown",
      sql: "application/sql",
      yaml: "application/yaml",
      xml: "application/xml",
      html: "text/html",
    };
    return {
      file,
      kind,
      mime: file.type || mimeMap[kind] || "text/plain",
      format: kind === "text" ? (ext ? ext.toUpperCase() : "Text") : kind.toUpperCase(),
      meta,
    };
  }

  return {
    file,
    kind: "unknown",
    mime: file.type || "application/octet-stream",
    format: ext ? ext.toUpperCase() : "Binary",
    meta: {},
  };
}

export function formatBytes(bytes: number, decimals = 1): string {
  if (!Number.isFinite(bytes)) return "-";
  if (bytes < 1024) return `${bytes} B`;
  const units = ["B", "KB", "MB", "GB"];
  let u = 0;
  let val = bytes;
  while (val >= 1024 && u < units.length - 1) {
    val /= 1024;
    u++;
  }
  return `${val.toFixed(val >= 100 ? 0 : decimals)} ${units[u]}`;
}
