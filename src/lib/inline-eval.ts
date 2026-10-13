export interface InlineResult {
  kind: "math" | "unit" | "uuid" | "password" | "color" | "base64" | "timestamp" | "bytes";
  label: string;
  value: string;
  hint: string;
}

function safeMathEval(expr: string): number | null {
  const clean = expr.replace(/^\s*=\s*/, "").trim();
  if (!clean || !/^[0-9+\-*/().%\s^]+$/.test(clean)) return null;
  const jsExpr = clean.replace(/\^/g, "**");
  try {
    const fn = new Function(`"use strict"; return (${jsExpr});`);
    const out = fn();
    if (typeof out === "number" && Number.isFinite(out)) return out;
    return null;
  } catch {
    return null;
  }
}

const LENGTH_TO_M: Record<string, number> = {
  m: 1,
  meter: 1,
  meters: 1,
  km: 1000,
  cm: 0.01,
  mm: 0.001,
  mi: 1609.344,
  mile: 1609.344,
  miles: 1609.344,
  ft: 0.3048,
  in: 0.0254,
  yd: 0.9144,
};

const WEIGHT_TO_KG: Record<string, number> = {
  kg: 1,
  g: 0.001,
  mg: 0.000001,
  lb: 0.45359237,
  lbs: 0.45359237,
  oz: 0.028349523,
};

function randomPassword(len = 20): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%^&*-_";
  const arr = new Uint32Array(len);
  crypto.getRandomValues(arr);
  return Array.from(arr, (n) => chars[n % chars.length]).join("");
}

function hexToRgb(hex: string): [number, number, number] | null {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return null;
  const n = parseInt(m[1], 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export function evaluateInlineQuery(raw: string): InlineResult | null {
  const q = raw.trim();
  if (!q) return null;

  const lower = q.toLowerCase();

  if (lower === "uuid") {
    return {
      kind: "uuid",
      label: "Random UUID v4",
      value: crypto.randomUUID(),
      hint: "Press Enter to copy",
    };
  }

  if (lower === "pass" || lower === "password") {
    return {
      kind: "password",
      label: "Strong Password (20 chars)",
      value: randomPassword(20),
      hint: "CSPRNG · Press Enter to copy",
    };
  }

  if (lower === "now" || lower === "unix" || lower === "timestamp") {
    const now = Date.now();
    return {
      kind: "timestamp",
      label: `Unix timestamp (${new Date(now).toISOString()})`,
      value: String(Math.floor(now / 1000)),
      hint: `ms: ${now} · Enter to copy`,
    };
  }

  if (lower.startsWith("b64 ")) {
    const payload = q.slice(4);
    try {
      const bytes = new TextEncoder().encode(payload);
      const bin = Array.from(bytes, (b) => String.fromCharCode(b)).join("");
      return {
        kind: "base64",
        label: "Base64 Encode",
        value: btoa(bin),
        hint: "Enter to copy encoded string",
      };
    } catch {
      return null;
    }
  }

  const rgb = hexToRgb(q);
  if (rgb) {
    return {
      kind: "color",
      label: `Color ${q.startsWith("#") ? q : `#${q}`}`,
      value: `rgb(${rgb[0]}, ${rgb[1]}, ${rgb[2]})`,
      hint: "Enter to copy RGB",
    };
  }

  // Unit conversion: e.g. "100 km to mi" or "72 f to c"
  const unitMatch = /^(-?\d+(?:\.\d+)?)\s*([a-zA-Z]+)\s+(?:to|in)\s+([a-zA-Z]+)$/i.exec(q);
  if (unitMatch) {
    const val = parseFloat(unitMatch[1]);
    const from = unitMatch[2].toLowerCase();
    const to = unitMatch[3].toLowerCase();
    if (from in LENGTH_TO_M && to in LENGTH_TO_M) {
      const res = (val * LENGTH_TO_M[from]) / LENGTH_TO_M[to];
      return {
        kind: "unit",
        label: `${val} ${from} in ${to}`,
        value: `${Number(res.toFixed(4))} ${to}`,
        hint: "Enter to copy",
      };
    }
    if (from in WEIGHT_TO_KG && to in WEIGHT_TO_KG) {
      const res = (val * WEIGHT_TO_KG[from]) / WEIGHT_TO_KG[to];
      return {
        kind: "unit",
        label: `${val} ${from} in ${to}`,
        value: `${Number(res.toFixed(4))} ${to}`,
        hint: "Enter to copy",
      };
    }
    if ((from === "c" || from === "f") && (to === "c" || to === "f")) {
      const res = from === to ? val : from === "c" ? (val * 9) / 5 + 32 : ((val - 32) * 5) / 9;
      return {
        kind: "unit",
        label: `${val}°${from.toUpperCase()} in °${to.toUpperCase()}`,
        value: `${Number(res.toFixed(2))} °${to.toUpperCase()}`,
        hint: "Enter to copy",
      };
    }
  }

  // Math expression: "= 24*365" or "1280 * 0.75"
  if (q.startsWith("=") || /[\d)]\s*[+\-*/^%]\s*[\d(]/.test(q)) {
    const res = safeMathEval(q);
    if (res !== null) {
      return {
        kind: "math",
        label: "Instant Calculation",
        value: String(Number(res.toFixed(8))),
        hint: "Enter to copy result",
      };
    }
  }

  return null;
}
