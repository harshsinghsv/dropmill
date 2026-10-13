export function toWords(s: string): string[] {
  return s
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/[_\-./]+/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
}

export function convertCase(text: string, mode: string): string {
  const words = toWords(text);
  switch (mode) {
    case "camel":
      return words.map((w, i) => (i === 0 ? w.toLowerCase() : w[0].toUpperCase() + w.slice(1).toLowerCase())).join("");
    case "pascal":
      return words.map((w) => w[0].toUpperCase() + w.slice(1).toLowerCase()).join("");
    case "snake":
      return words.map((w) => w.toLowerCase()).join("_");
    case "kebab":
      return words.map((w) => w.toLowerCase()).join("-");
    case "constant":
      return words.map((w) => w.toUpperCase()).join("_");
    case "dot":
      return words.map((w) => w.toLowerCase()).join(".");
    case "path":
      return words.map((w) => w.toLowerCase()).join("/");
    case "lower":
      return text.toLowerCase();
    case "upper":
      return text.toUpperCase();
    case "title":
      return words.map((w) => w[0].toUpperCase() + w.slice(1).toLowerCase()).join(" ");
    case "sentence":
      return text.charAt(0).toUpperCase() + text.slice(1).toLowerCase();
    default:
      return text;
  }
}

export function cleanText(text: string, mode: string): string {
  const lines = text.split(/\r?\n/);
  switch (mode) {
    case "dedupe":
      return Array.from(new Set(lines)).join("\n");
    case "sort":
      return [...lines].sort((a, b) => a.localeCompare(b)).join("\n");
    case "reverse":
      return [...lines].reverse().join("\n");
    case "empty":
      return lines.filter((l) => l.trim().length > 0).join("\n");
    case "urls":
      return (text.match(/https?:\/\/[^\s"'<>]+/g) ?? []).join("\n");
    case "emails":
      return (text.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g) ?? []).join("\n");
    case "hashtags":
      return (text.match(/#[a-zA-Z0-9_]+/g) ?? []).join("\n");
    case "mentions":
      return (text.match(/@[a-zA-Z0-9_]+/g) ?? []).join("\n");
    case "shuffle": {
      const copy = [...lines];
      for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      return copy.join("\n");
    }
    case "trim":
      return lines.map((l) => l.trim()).join("\n");
    case "spaces":
      return text.replace(/[ \t]+/g, " ").trim();
    case "strip-html":
      return text.replace(/<[^>]+>/g, "");
    case "smart-quotes":
      return text.replace(/[“”]/g, '"').replace(/[‘’]/g, "'");
    case "numbers":
      return (text.match(/-?\d+(?:\.\d+)?/g) ?? []).join("\n");
    case "phones":
      return (text.match(/(?:\+?\d{1,3}[\s.-]?)?(?:\(\d{3}\)|\d{3})[\s.-]?\d{3}[\s.-]?\d{4}/g) ?? []).join("\n");
    default:
      return text;
  }
}

function mapAlphabet(text: string, upperStart: number, lowerStart: number): string {
  return Array.from(text, (ch) => {
    const code = ch.charCodeAt(0);
    if (code >= 65 && code <= 90) return String.fromCodePoint(upperStart + (code - 65));
    if (code >= 97 && code <= 122) return String.fromCodePoint(lowerStart + (code - 97));
    return ch;
  }).join("");
}

const UPSIDE_DOWN: Record<string, string> = {
  a: "ɐ", b: "q", c: "ɔ", d: "p", e: "ǝ", f: "ɟ", g: "ƃ", h: "ɥ", i: "ᴉ", j: "ɾ", k: "ʞ", l: "l", m: "ɯ",
  n: "u", o: "o", p: "d", q: "b", r: "ɹ", s: "s", t: "ʇ", u: "n", v: "ʌ", w: "ʍ", x: "x", y: "ʎ", z: "z",
};

export function fancyTransform(text: string, mode: string): string {
  switch (mode) {
    case "bold":
      return mapAlphabet(text, 0x1d400, 0x1d41a);
    case "italic":
      return mapAlphabet(text, 0x1d434, 0x1d44e);
    case "cursive":
      return mapAlphabet(text, 0x1d4d0, 0x1d4ea);
    case "bubble":
      return mapAlphabet(text, 0x24b6, 0x24d0);
    case "strikethrough":
      return Array.from(text, (c) => (c === " " ? c : c + "\u0336")).join("");
    case "upside-down":
      return Array.from(text.toLowerCase(), (c) => UPSIDE_DOWN[c] ?? c).reverse().join("");
    case "small-caps": {
      const sc = "ᴀʙᴄᴅᴇғɢʜɪᴊᴋʟᴍɴᴏᴘǫʀsᴛᴜᴠᴡxʏᴢ";
      return Array.from(text, (c) => {
        const idx = c.toLowerCase().charCodeAt(0) - 97;
        return idx >= 0 && idx < 26 ? sc[idx] : c;
      }).join("");
    }
    case "plain":
      return text.normalize("NFKD").replace(/[\u0300-\u036f]/g, "");
    default:
      return mapAlphabet(text, 0x1d400, 0x1d41a);
  }
}

const MORSE_MAP: Record<string, string> = {
  A: ".-", B: "-...", C: "-.-.", D: "-..", E: ".", F: "..-.", G: "--.", H: "....", I: "..", J: ".---",
  K: "-.-", L: ".-..", M: "--", N: "-.", O: "---", P: ".--.", Q: "--.-", R: ".-.", S: "...", T: "-",
  U: "..-", V: "...-", W: ".--", X: "-..-", Y: "-.--", Z: "--..", "0": "-----", "1": ".----", "2": "..---",
  "3": "...--", "4": "....-", "5": ".....", "6": "-....", "7": "--...", "8": "---..", "9": "----.",
};

export function encodeText(text: string, mode: string): string {
  try {
    switch (mode) {
      case "hex-enc":
        return Array.from(new TextEncoder().encode(text), (b) => b.toString(16).padStart(2, "0")).join(" ");
      case "hex-dec": {
        const bytes = text.trim().split(/\s+/).map((h) => parseInt(h, 16));
        return new TextDecoder().decode(new Uint8Array(bytes));
      }
      case "binary":
        return Array.from(new TextEncoder().encode(text), (b) => b.toString(2).padStart(8, "0")).join(" ");
      case "octal":
        return Array.from(new TextEncoder().encode(text), (b) => b.toString(8).padStart(3, "0")).join(" ");
      case "ascii":
        return Array.from(text, (c) => c.charCodeAt(0)).join(" ");
      case "unicode":
        return Array.from(text, (c) => `U+${(c.codePointAt(0) ?? 0).toString(16).toUpperCase().padStart(4, "0")}`).join(" ");
      case "morse":
        return Array.from(text.toUpperCase(), (c) => (c === " " ? "/" : MORSE_MAP[c] ?? c)).join(" ");
      case "rot13":
        return text.replace(/[a-zA-Z]/g, (c) => {
          const base = c <= "Z" ? 65 : 97;
          return String.fromCharCode(((c.charCodeAt(0) - base + 13) % 26) + base);
        });
      case "b64-enc":
        return btoa(Array.from(new TextEncoder().encode(text), (b) => String.fromCharCode(b)).join(""));
      case "b64-dec":
        return new TextDecoder().decode(Uint8Array.from(atob(text.trim()), (c) => c.charCodeAt(0)));
      case "url-enc":
        return encodeURIComponent(text);
      case "url-dec":
        return decodeURIComponent(text);
      case "html-enc":
        return text.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
      case "html-dec":
        return text.replace(/&amp;|&lt;|&gt;|&quot;|&#39;/g, (m) => ({ "&amp;": "&", "&lt;": "<", "&gt;": ">", "&quot;": '"', "&#39;": "'" }[m]!));
      default:
        return text;
    }
  } catch {
    return "Invalid encoded input";
  }
}

export function generateLorem(paragraphs = 3): string {
  const base =
    "Local-first software keeps user documents on the user's own hardware without opaque cloud round-trips. Modern browsers ship WebAssembly, Canvas, Web Audio, and Web Crypto primitives capable of fast offline editing.";
  return Array.from({ length: Math.max(1, Math.min(20, paragraphs)) }, () => base).join("\n\n");
}

export function redactPii(text: string): string {
  return text
    .replace(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g, "[REDACTED_EMAIL]")
    .replace(/(?:\+?\d{1,3}[\s.-]?)?(?:\(\d{3}\)|\d{3})[\s.-]?\d{3}[\s.-]?\d{4}/g, "[REDACTED_PHONE]")
    .replace(/\b(?:\d[ -]*?){13,19}\b/g, "[REDACTED_CARD]")
    .replace(/\b(?:\d{1,3}\.){3}\d{1,3}\b/g, "[REDACTED_IP]");
}
