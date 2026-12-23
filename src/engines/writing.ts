// Case, cleanup, comparison and wording functions used by the text tools.
import { fancyTransform } from "./text-transforms.ts";

const words = (s: string) =>
  s
    .replace(/(\p{Ll}|\p{N})(\p{Lu})/gu, "$1 $2")
    .replace(/(\p{Lu})(\p{Lu}\p{Ll})/gu, "$1 $2")
    .replace(/['’]/g, "")
    .split(/[^\p{L}\p{M}\p{N}]+/u)
    .filter(Boolean);
const cap = (w: string) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase();
const joined = (fn: (w: string[]) => string) => (s: string) => s.split("\n").map((l) => fn(words(l))).join("\n");

export const CASES: Record<string, (s: string) => string> = {
  camel: joined((w) => w.map((x, i) => (i ? cap(x) : x.toLowerCase())).join("")),
  pascal: joined((w) => w.map(cap).join("")),
  snake: joined((w) => w.join("_").toLowerCase()),
  kebab: joined((w) => w.join("-").toLowerCase()),
  screamingSnake: joined((w) => w.join("_").toUpperCase()),
  dot: joined((w) => w.join(".").toLowerCase()),
  path: joined((w) => w.join("/").toLowerCase()),
  lower: (s) => s.toLowerCase(),
  upper: (s) => s.toUpperCase(),
  title: (s) => s.replace(/\p{L}[\p{L}\p{M}'’]*/gu, cap),
  sentence: (s) => s.toLowerCase().replace(/(^|[.!?]\s+|\n\s*)(\p{L})/gu, (_, a, b) => a + b.toUpperCase()),
};

const lines = (fn: (l: string[]) => string[]) => (s: string) => fn(s.split(/\r?\n/)).join("\n");
const found = (rx: RegExp) => (s: string) => (s.match(rx) ?? []).join("\n");
export const CLEANERS: Record<string, (s: string, random: (max: number) => number) => string> = {
  dedupeLines: lines((l) => [...new Set(l)]),
  sortNatural: lines((l) => [...l].sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))),
  sortLength: lines((l) => [...l].sort((a, b) => a.length - b.length)),
  reverseLines: lines((l) => [...l].reverse()),
  removeEmptyLines: lines((l) => l.filter((x) => x.trim())),
  trimLines: lines((l) => l.map((x) => x.trim())),
  collapseSpaces: lines((l) => l.map((x) => x.replace(/[ \t\u00a0]+/g, " "))),
  stripHtml: (s) =>
    unescapeHtml(
      s
        .replace(/<!--[\s\S]*?-->|<(script|style)\b[\s\S]*?<\/\1\s*>/gi, "")
        .replace(/<br\s*\/?>|<\/(p|div|li|h[1-6]|tr)>/gi, "\n")
        .replace(/<\/?[a-z][^>]*>/gi, ""),
    ).replace(/\n{3,}/g, "\n\n").trim(),
  smartQuotesToStraight: (s) => s.replace(/[“”„‟]/g, '"').replace(/[‘’‚‛]/g, "'"),
  shuffleLines: (s, random) => {
    const l = s.split(/\r?\n/);
    for (let i = l.length - 1; i > 0; i--) {
      const j = random(i + 1);
      [l[i], l[j]] = [l[j], l[i]];
    }
    return l.join("\n");
  },
  urls: (s) => (s.match(/https?:\/\/[^\s"'<>]+/g) ?? []).map((u) => u.replace(/[.,;:!?)\]}]+$/, (end) => (end[0] === ")" && u.includes("(") ? ")" : ""))).join("\n"),
  emails: found(/[\p{L}\p{N}._%+-]+@[\p{L}\p{N}-]+(?:\.[\p{L}\p{N}-]+)+/gu),
  hashtags: found(/(?<![\p{L}\p{N}_&/])#[\p{L}\p{M}\p{N}_]*\p{L}[\p{L}\p{M}\p{N}_]*/gu),
  mentions: found(/(?<![\p{L}\p{N}_.@/])@[A-Za-z0-9_](?:[A-Za-z0-9_.]*[A-Za-z0-9_])?/gu),
  numbers: found(/(?<![\p{L}\p{N}.])-?(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?/gu),
  phones: found(/(?<![\w.])(?:\+\d[\d\s().-]{7,17}\d|\(?\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4}|\d{5}[\s-]\d{5})(?!\w)/g),
};

const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: "\u00a0", copy: "©", reg: "®", trade: "™", hellip: "…", mdash: "—", ndash: "–", lsquo: "‘", rsquo: "’", ldquo: "“", rdquo: "”", bull: "•", middot: "·", euro: "€", pound: "£", yen: "¥", cent: "¢", deg: "°", times: "×", divide: "÷", laquo: "«", raquo: "»", sect: "§", para: "¶", frac12: "½", eacute: "é", egrave: "è", agrave: "à", ccedil: "ç", ntilde: "ñ", ouml: "ö", uuml: "ü", auml: "ä", szlig: "ß" };
export const escapeHtml = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
export const unescapeHtml = (s: string) =>
  s.replace(/&(?:#x([0-9a-f]{1,6})|#(\d{1,7})|([a-z][a-z0-9]*));/gi, (all, hex, dec, name) => {
    if (name) return Object.hasOwn(ENTITIES, name) ? ENTITIES[name] : all;
    const n = hex ? parseInt(hex, 16) : Number(dec);
    return n > 0 && n <= 0x10ffff ? String.fromCodePoint(n) : all;
  });

const STYLES: Record<string, string> = { bold: "bold", italic: "italic", script: "cursive", circled: "bubble", strikethrough: "strikethrough", "small-caps": "small-caps", "upside-down": "upside-down" };
export const FANCY_STYLES = Object.keys(STYLES);
const SMALL = "ᴀʙᴄᴅᴇғɢʜɪᴊᴋʟᴍɴᴏᴘǫʀsᴛᴜᴠᴡxʏᴢ";
// Unicode has no italic "h" beside the other italic letters, so it uses the Planck constant sign.
export const fancy = (s: string, style: string) => fancyTransform(s, STYLES[style] ?? "bold").replaceAll("\u{1D455}", "ℎ");
export const plain = (s: string) =>
  Array.from(s, (c) => (SMALL.includes(c) ? String.fromCharCode(97 + SMALL.indexOf(c)) : c))
    .join("")
    .normalize("NFKC")
    .replace(/[\u0335-\u0338\u0332\u0333]/g, "");

/** Line diff by longest common subsequence. */
export function diffLines(a: string, b: string): { kind: " " | "-" | "+"; line: string }[] {
  const [x, y] = [a.split(/\r?\n/), b.split(/\r?\n/)];
  let start = 0;
  while (start < x.length && start < y.length && x[start] === y[start]) start++;
  let end = 0;
  while (end < x.length - start && end < y.length - start && x.at(-1 - end) === y.at(-1 - end)) end++;
  const [p, q] = [x.slice(start, x.length - end), y.slice(start, y.length - end)];
  if (p.length * q.length > 9e6) throw new Error("These texts differ in too many lines to compare here.");
  const w = q.length + 1;
  const t = new Uint32Array((p.length + 1) * w);
  for (let i = p.length - 1; i >= 0; i--)
    for (let j = q.length - 1; j >= 0; j--) t[i * w + j] = p[i] === q[j] ? t[(i + 1) * w + j + 1] + 1 : Math.max(t[(i + 1) * w + j], t[i * w + j + 1]);
  const mid: { kind: " " | "-" | "+"; line: string }[] = [];
  let [i, j] = [0, 0];
  while (i < p.length || j < q.length) {
    if (i < p.length && j < q.length && p[i] === q[j]) mid.push({ kind: " ", line: p[i++] }), j++;
    else if (i < p.length && (j === q.length || t[(i + 1) * w + j] >= t[i * w + j + 1])) mid.push({ kind: "-", line: p[i++] });
    else mid.push({ kind: "+", line: q[j++] });
  }
  const same = (l: string[]) => l.map((line) => ({ kind: " " as const, line }));
  return [...same(x.slice(0, start)), ...mid, ...same(end ? x.slice(-end) : [])];
}

const ONES = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split(" ");
const TENS = "  twenty thirty forty fifty sixty seventy eighty ninety".split(" ");
const SCALES = ["", " thousand", " million", " billion", " trillion", " quadrillion", " quintillion"];
export function integerWords(n: bigint): string {
  if (n < 20n) return ONES[Number(n)];
  const below1000 = (x: number): string =>
    x < 20 ? ONES[x] : x < 100 ? TENS[Math.floor(x / 10)] + (x % 10 ? "-" + ONES[x % 10] : "") : ONES[Math.floor(x / 100)] + " hundred" + (x % 100 ? " " + below1000(x % 100) : "");
  const parts: string[] = [];
  for (let i = 0; n > 0n; i++, n /= 1000n) {
    if (i >= SCALES.length) throw new Error("That number is too large.");
    if (n % 1000n) parts.unshift(below1000(Number(n % 1000n)) + SCALES[i]);
  }
  return parts.join(" ");
}
export const digitWords = (digits: string) => Array.from(digits, (d) => ONES[+d]).join(" ");

const ROMAN: [number, string][] = [[1000, "M"], [900, "CM"], [500, "D"], [400, "CD"], [100, "C"], [90, "XC"], [50, "L"], [40, "XL"], [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]];
export const toRoman = (n: number) => ROMAN.reduce((s, [v, r]) => { while (n >= v) (s += r), (n -= v); return s; }, "");

// Whitespace and comments are removed only outside quoted text.
const outsideStrings = (src: string, strings: RegExp, skip: RegExp, fill: string) =>
  src.replace(new RegExp(`(${strings.source})|(?:${skip.source})+`, "g"), (_, quoted) => quoted ?? fill).trim();
const SQL_STRINGS = /'(?:[^']|'')*'|"[^"]*"|`[^`]*`/;
export const minifySql = (s: string) => outsideStrings(s, SQL_STRINGS, /--[^\n]*(?:\n|$)|\/\*[\s\S]*?\*\/|\s/, " ");
export function formatSqlText(s: string) {
  const breaks = /\b(SELECT|FROM|WHERE|AND|OR|ORDER BY|GROUP BY|HAVING|LIMIT|INSERT INTO|VALUES|UPDATE|SET|DELETE FROM|CREATE TABLE|(?:LEFT |RIGHT |INNER |FULL |CROSS )?(?:OUTER )?JOIN|ON|UNION(?: ALL)?)\b/gi;
  return s
    .split(new RegExp(`(${SQL_STRINGS.source}|--[^\\n]*(?:\\n|$)|/\\*[\\s\\S]*?\\*/)`))
    .map((part, i) => (i % 2 ? (part.startsWith("--") ? part.trimEnd() + "\n" : part) : part.replace(/\s+/g, " ").replace(breaks, (k) => `\n${/^(AND|OR|ON)$/i.test(k) ? "  " : ""}${k.toUpperCase()}`)))
    .join("")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/(BETWEEN [^\n]*)\n {2}AND/gi, "$1AND")
    .replace(/\n{2,}/g, "\n")
    .trim();
}
export const minifyCss = (s: string) =>
  outsideStrings(s, /"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|url\([^"')]*\)/, /\/\*[\s\S]*?\*\/|\s/, " ").replace(
    /("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|url\([^"')]*\))| *([{};,>]) *|: +/g,
    (m, quoted, mark) => quoted ?? mark ?? (m.startsWith(":") ? ":" : m),
  ).replace(/;}/g, "}");
export const minifyHtml = (s: string) =>
  s
    .replace(/(<(pre|textarea|script|style)\b[\s\S]*?<\/\2\s*>)|<!--(?!\[if)[\s\S]*?-->|\s+/gi, (m, keep) => keep ?? (m.startsWith("<!--") ? "" : " "))
    .replace(/ {2,}(?=<)/g, " ")
    .trim();
