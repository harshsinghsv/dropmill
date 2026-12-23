import { randomInt } from "../../../../mcp/random-engines.mjs";
import { TEXT_TOOLS } from "../../../../mcp/text-engines.mjs";
import * as W from "../../../engines/writing.ts";
import { DATE_FORMS } from "./dates.ts";
import { DEV_FORMS, fakeName } from "./dev.ts";
import { b64, SECURITY_FORMS } from "./security.ts";
import { fail, num, str, type Field, type Form, type Options } from "./types.ts";

const JSON_SAMPLE = '{\n  "name": "Dropmill",\n  "version": 3,\n  "tags": ["local", "private"],\n  "owner": { "team": "Tools", "active": true }\n}';
const CSV_SAMPLE = 'name,role,salary\nAda,Staff Engineer,185000\n"Hopper, Grace",Principal,195000\nAlan,Researcher,172000';
const PROSE = "Dropmill runs on your device. Your files stay with you.\nTry it with your own text.";
const HTML_SAMPLE = '<div class="card"><h2>Hello</h2><p>Tea &amp; <b>cake</b></p></div>';
const CSS_SAMPLE = ".card { color: #123; padding: 8px 12px; }\n.card :hover { color: red; }";
const SQL_SAMPLE = "select id, name from users where active = 1 and note = 'read and write' order by name limit 25";
const XML_SAMPLE = "<note><to>Ada</to><message>Tea at four</message></note>";
const NAMES = "getUserName from HTTPServer, then save-file";

/** A tool whose logic lives in the module shared with the AI connection. */
const shared = (id: string, sample: string, fields: Field[] = [], adapt: (o: Options) => Options = (o) => o): Form => ({ input: "text", sample, fields, run: ({ text, o }) => TEXT_TOOLS[id](text, adapt(o)) });
const codec = (id: string, sample: string, dir = "encode"): Form => shared(id, sample, [{ key: "dir", label: "Direction", type: "select", choices: [["encode", "Encode"], ["decode", "Decode"]], value: dir }]);
const table: Field = { key: "table", label: "Table name", value: "people" };
const dialect: Field = { key: "dialect", label: "Database", type: "select", choices: [["postgres", "PostgreSQL"], ["mysql", "MySQL"], ["sqlite", "SQLite"], ["sqlserver", "SQL Server"]] };
const create = (value: boolean): Field => ({ key: "create", label: "Include CREATE TABLE", type: "checkbox", value });
const plainText = (sample: string, fn: (s: string) => string): Form => ({ input: "text", sample, run: ({ text }) => ({ text: fn(text) }) });

const caseForm = (value: string): Form => ({
  input: "text",
  sample: NAMES,
  fields: [{ key: "case", label: "Case", type: "select", value, choices: [["camel", "camelCase"], ["pascal", "PascalCase"], ["snake", "snake_case"], ["kebab", "kebab-case"], ["screamingSnake", "CONSTANT_CASE"], ["dot", "dot.case"], ["path", "path/case"], ["lower", "lowercase"], ["upper", "UPPERCASE"], ["title", "Title Case"], ["sentence", "Sentence case"]] }],
  run: ({ text, o }) => ({ text: W.CASES[str(o, "case", value)](text) }),
});
const cleanChoices: [string, string][] = [["trimLines", "Trim each line"], ["dedupeLines", "Remove duplicate lines"], ["sortNatural", "Sort A to Z"], ["sortLength", "Sort by length"], ["reverseLines", "Reverse the order"], ["shuffleLines", "Shuffle"], ["removeEmptyLines", "Remove empty lines"], ["collapseSpaces", "Remove extra spaces"], ["stripHtml", "Remove HTML tags"], ["smartQuotesToStraight", "Straighten quotes"], ["urls", "Extract links"], ["emails", "Extract email addresses"], ["phones", "Extract phone numbers"], ["hashtags", "Extract hashtags"], ["mentions", "Extract mentions"], ["numbers", "Extract numbers"]];
const cleanForm = (value: string): Form => ({
  input: "text",
  again: value === "shuffleLines" ? "Shuffle again" : undefined,
  sample: "Visit https://example.com today\n  banana  10\napple 2 “fresh”\napple 2 “fresh”\n\nAsk @ada or mail ada@example.com #launch +91 98765 43210",
  fields: [{ key: "op", label: "Action", type: "select", value, choices: cleanChoices }],
  run: ({ text, o }) => ({ text: W.CLEANERS[str(o, "op", value)](text, randomInt) }),
});
const fancyForm = (value: string): Form => ({
  input: "text",
  sample: "Hello there",
  fields: [{ key: "style", label: "Style", type: "select", value, choices: W.FANCY_STYLES }],
  run: ({ text, o }) => ({ text: W.fancy(text, str(o, "style", value)) }),
});

const diffForm = (normalize: (s: string) => string, a: string, b: string): Form => ({
  input: "text",
  label: "Original",
  sample: a,
  fields: [{ key: "changed", label: "Changed version", type: "textarea", value: b }],
  run: ({ text, o }) => {
    const d = W.diffLines(normalize(text), normalize(str(o, "changed")));
    const [minus, plus] = ["-", "+"].map((k) => d.filter((x) => x.kind === k).length);
    return { text: d.map((x) => `${x.kind} ${x.line}`).join("\n"), summary: minus || plus ? `${minus} line(s) removed, ${plus} added` : "No differences" };
  },
});
const sortedJson = (s: string) => TEXT_TOOLS["json-sort-keys"](s, {}).text;

const numbers = (text: string) => {
  const list = text.split(/[\s,;]+/).filter(Boolean).map((x) => (Number.isFinite(Number(x)) ? Number(x) : fail(`"${x}" is not a number.`)));
  return list.length ? list : fail("Enter some numbers.");
};
const tidy = (n: number) => +n.toPrecision(10);
/** Linear interpolation between ranks, as in Excel's PERCENTILE.INC. */
export const percentile = (sorted: number[], p: number) => {
  const at = ((sorted.length - 1) * p) / 100;
  const low = Math.floor(at);
  return tidy(sorted[low] + (sorted[Math.min(low + 1, sorted.length - 1)] - sorted[low]) * (at - low));
};
const DATASET = "12, 18, 25, 29, 34, 41, 47, 52, 68";
const statistics = (view: "all" | "deviation" | "percentiles"): Form => ({
  input: "text",
  label: "Numbers",
  sample: DATASET,
  run: ({ text }) => {
    const n = numbers(text).sort((a, b) => a - b);
    const mean = n.reduce((a, b) => a + b, 0) / n.length;
    const squares = n.reduce((a, b) => a + (b - mean) ** 2, 0);
    const counts = new Map<number, number>();
    for (const x of n) counts.set(x, (counts.get(x) ?? 0) + 1);
    const top = Math.max(...counts.values());
    const [q1, q3] = [percentile(n, 25), percentile(n, 75)];
    const outliers = n.filter((x) => x < q1 - 1.5 * (q3 - q1) || x > q3 + 1.5 * (q3 - q1));
    const deviation: [string, string | number][] = [["Sample standard deviation", n.length > 1 ? tidy(Math.sqrt(squares / (n.length - 1))) : "Needs 2 numbers"], ["Population standard deviation", tidy(Math.sqrt(squares / n.length))], ["Sample variance", n.length > 1 ? tidy(squares / (n.length - 1)) : "Needs 2 numbers"], ["Population variance", tidy(squares / n.length)]];
    const quartiles: [string, string | number][] = [["Lower quartile (Q1)", q1], ["Median", percentile(n, 50)], ["Upper quartile (Q3)", q3], ["Interquartile range", tidy(q3 - q1)]];
    const basic: [string, string | number][] = [["Count", n.length], ["Mean", tidy(mean)]];
    if (view === "deviation") return { rows: [...basic, ...deviation] };
    if (view === "percentiles") return { rows: [...quartiles, ...[1, 5, 10, 20, 30, 40, 60, 70, 80, 90, 95, 99].map((p): [string, number] => ["P" + p, percentile(n, p)])] };
    return { rows: [...basic, ["Sum", tidy(mean * n.length)], ["Lowest", n[0]], ["Highest", n.at(-1)!], ["Mode", top === 1 ? "None" : [...counts].filter(([, c]) => c === top).map(([x]) => x).join(", ")], ...quartiles, ...deviation, ["Outliers", outliers.join(", ") || "None"]] };
  },
});

function parseBase(raw: string, base: number) {
  const s = raw.trim().toLowerCase().replace(/[\s_]/g, "").replace(base === 16 ? /^(-?)0x/ : base === 2 ? /^(-?)0b/ : base === 8 ? /^(-?)0o/ : /^(-?)(?!)/, "$1");
  const digits = s.replace(/^-/, "");
  let n = 0n;
  for (const c of digits || fail("Enter a number.")) {
    const d = /[0-9a-z]/.test(c) ? parseInt(c, 36) : 99;
    n = d < base ? n * BigInt(base) + BigInt(d) : fail(`"${c}" is not a digit in base ${base}.`);
  }
  return s.startsWith("-") ? -n : n;
}
const CURRENCIES: Record<string, [string, string, string, string]> = { USD: ["dollar", "dollars", "cent", "cents"], INR: ["rupee", "rupees", "paisa", "paise"], EUR: ["euro", "euros", "cent", "cents"], GBP: ["pound", "pounds", "penny", "pence"] };
const amount = (o: Options) => /^(-?)(\d+)(?:\.(\d+))?$/.exec(str(o, "value").replace(/[,\s]/g, "")) ?? fail("Enter a number such as 1,250.75.");

const LIMITS: [string, number][] = [["X post", 280], ["Instagram caption", 2200], ["LinkedIn post", 3000], ["TikTok caption", 2200], ["YouTube title", 100], ["SEO title", 60], ["SEO description", 160], ["SMS", 160]];
const tokens = (s: string) => s.toLowerCase().match(/[\p{L}\p{N}]+(?:['’][\p{L}]+)*/gu) ?? [];
const FILLER = new Set("a an the and or but of to in on at for with is are was were be been it this that as by from i you we they he she not your our".split(" "));
const byCount = (m: Map<string, number>) => [...m].filter(([, n]) => n > 1).sort((a, b) => b[1] - a[1]);
const tally = (list: string[]) => list.reduce((m, x) => m.set(x, (m.get(x) ?? 0) + 1), new Map<string, number>());

function xmlTree(text: string) {
  if (typeof DOMParser === "undefined") fail("XML needs a browser.");
  const doc = new DOMParser().parseFromString(text.trim(), "application/xml");
  const problem = doc.querySelector("parsererror");
  return problem ? fail(`Invalid XML: ${(problem.querySelector("div") ?? problem).textContent?.trim().split("\n")[0]}`) : doc;
}
function formatXml(doc: Document, declaration: string) {
  const s = new XMLSerializer();
  const walk = (n: Node, d: number): string => {
    const pad = "  ".repeat(d);
    if (n.nodeType === Node.TEXT_NODE) return n.nodeValue!.trim() ? pad + s.serializeToString(n).trim() : "";
    const kids = [...n.childNodes].filter((k) => k.nodeType !== Node.TEXT_NODE || k.nodeValue!.trim());
    // Text mixed with tags is left exactly as written, because spaces there can matter.
    if (n.nodeType !== Node.ELEMENT_NODE || !kids.length || kids.some((k) => k.nodeType === Node.TEXT_NODE || k.nodeType === Node.CDATA_SECTION_NODE)) return pad + s.serializeToString(n);
    const open = s.serializeToString(n.cloneNode(false)).replace(/\s*\/>$/, ">").replace(/><\/[^>]+>$/, ">");
    return [pad + open, ...kids.map((k) => walk(k, d + 1)), `${pad}</${n.nodeName}>`].join("\n");
  };
  return [declaration, ...[...doc.childNodes].map((n) => walk(n, 0))].filter(Boolean).join("\n");
}
const beautify = async (source: string, parser: "html" | "css") => {
  const [{ format }, plugin] = await Promise.all([import("prettier/standalone"), parser === "css" ? import("prettier/plugins/postcss") : import("prettier/plugins/html")]);
  try {
    return (await format(source, { parser, plugins: [plugin.default ?? plugin], printWidth: 100 })).trimEnd();
  } catch (e) {
    return fail(`Could not read this ${parser.toUpperCase()}: ${(e as Error).message.split("\n")[0]}`);
  }
};
const color = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const [x, n] = [Math.max(r, g, b) / 255, Math.min(r, g, b) / 255];
  const [l, d] = [(x + n) / 2, x - n];
  const h = !d ? 0 : x === r / 255 ? ((g - b) / 255 / d + 6) % 6 : x === g / 255 ? (b - r) / 255 / d + 2 : (r - g) / 255 / d + 4;
  return `${hex}   rgb(${r}, ${g}, ${b})   hsl(${Math.round(h * 60)}, ${Math.round((d ? d / (1 - Math.abs(2 * l - 1)) : 0) * 100)}%, ${Math.round(l * 100)}%)`;
};

const ratio: Form = {
  input: "none",
  fields: [{ key: "a", label: "a", type: "number", value: 4 }, { key: "b", label: "b", type: "number", value: 6 }, { key: "c", label: "c, to solve a : b = c : x", type: "number", value: 10 }],
  run: ({ o }) => {
    const [a, b, c] = [num(o, "a", 4), num(o, "b", 6), num(o, "c", 10)];
    if (!a || !b) fail("a and b cannot be zero.");
    const places = Math.max(...[a, b].map((n) => /(?:\.(\d+))?$/.exec(String(n))?.[1]?.length ?? 0));
    const [x, y] = [a, b].map((n) => Math.round(n * 10 ** places));
    const gcd = (p: number, q: number): number => (q ? gcd(q, p % q) : Math.abs(p));
    const g = gcd(x, y);
    return { rows: [["Simplified", `${x / g} : ${y / g}`], ["x", tidy((b * c) / a)], ["a ÷ b", tidy(a / b)], ["Share of the total", a + b ? `${tidy((a / (a + b)) * 100)}% and ${tidy((b / (a + b)) * 100)}%` : "Undefined"]] };
  },
};

export const TEXT_FORMS: Record<string, Form> = {
  ...DATE_FORMS,
  ...DEV_FORMS,
  ...SECURITY_FORMS,
  // JSON and YAML
  "json-studio": shared("json-studio", JSON_SAMPLE),
  "json-formatter": shared("json-formatter", '{"name":"Dropmill","tags":["local","private"]}'),
  "json-viewer": shared("json-viewer", '{"name":"Dropmill","tags":["local","private"]}'),
  "json-validator": shared("json-validator", JSON_SAMPLE),
  "json-schema": shared("json-schema", JSON_SAMPLE),
  "json-minifier": shared("json-minifier", JSON_SAMPLE),
  "json-sort-keys": shared("json-sort-keys", JSON_SAMPLE),
  "json-flatten": shared("json-flatten", JSON_SAMPLE),
  "json-unflatten": shared("json-unflatten", '{\n  "owner.team": "Tools",\n  "tags.0": "local",\n  "tags.1": "private"\n}'),
  "json-escape": shared("json-escape", 'She said "hello"\nand left.'),
  "json-unescape": shared("json-unescape", '"She said \\"hello\\"\\nand left."'),
  "json-path": shared("json-path", JSON_SAMPLE, [{ key: "path", label: "JSONPath", value: "$.tags[*]" }]),
  "json-to-typescript": shared("json-to-typescript", JSON_SAMPLE, [{ key: "name", label: "Type name", value: "Root" }]),
  "json-to-schema": shared("json-to-schema", '[\n  { "id": 101, "email": "ada@example.com", "score": 98.5 },\n  { "id": 102, "email": "alan@example.com", "score": 91, "admin": true }\n]', [{ key: "target", label: "Output", type: "select", choices: [["zod", "Zod and TypeScript"], ["typescript", "TypeScript"], ["pydantic", "Python Pydantic"], ["sql", "PostgreSQL table"]] }, { key: "name", label: "Name", value: "RecordItem" }]),
  "yaml-formatter": shared("yaml-formatter", "name:   Dropmill\ntools: [pdf,   images]"),
  "yaml-json": shared("yaml-json", "name: Dropmill\noffline: true\ntools:\n  - pdf\n  - images", [{ key: "to", label: "Convert to", type: "select", choices: [["json", "JSON"], ["yaml", "YAML"]] }]),
  // CSV and SQL
  "csv-to-json": shared("csv-to-json", CSV_SAMPLE),
  "json-to-csv": shared("json-to-csv", '[\n  { "name": "Ada", "address": { "city": "London" } },\n  { "name": "Alan", "address": { "city": "Wilmslow" } }\n]'),
  "tsv-to-csv": shared("tsv-to-csv", "name\trole\nAda\tEngineer"),
  "csv-to-tsv": shared("csv-to-tsv", CSV_SAMPLE),
  "csv-delimiter-converter": shared("csv-delimiter-converter", CSV_SAMPLE, [{ key: "to", label: "New delimiter", type: "select", value: "semicolon", choices: ["semicolon", "comma", "tab", "pipe"] }]),
  "csv-validator": shared("csv-validator", CSV_SAMPLE),
  "csv-formatter": shared("csv-formatter", CSV_SAMPLE),
  "csv-to-sql": shared("csv-to-sql", CSV_SAMPLE, [table, dialect, create(true), { key: "query", label: "Or query the data (optional)", placeholder: "SELECT name FROM data WHERE salary > 180000" }]),
  "json-to-sql": shared("json-to-sql", '[{ "id": 1, "name": "Ada" }, { "id": 2, "name": "Alan" }]', [table, dialect, create(false)]),
  "sql-insert-generator": shared("sql-insert-generator", CSV_SAMPLE, [table, dialect, create(false)]),
  "sql-in-clause": shared("sql-in-clause", "101\n102\n103"),
  "sql-formatter": plainText(SQL_SAMPLE, W.formatSqlText),
  "sql-minifier": plainText("SELECT id, name -- the basics\nFROM users\nWHERE note = 'two  spaces'", W.minifySql),
  // Markup
  "html-entities": plainText(HTML_SAMPLE, W.escapeHtml),
  "html-decode": plainText("&lt;b&gt;Tea &amp; cake&lt;/b&gt; &#x2014; &#39;yes&#39;", W.unescapeHtml),
  "html-formatter": { input: "text", sample: HTML_SAMPLE, run: async ({ text }) => ({ text: await beautify(text, "html") }) },
  "html-minifier": plainText(HTML_SAMPLE.replaceAll("><", ">\n  <") + "\n<!-- note -->", W.minifyHtml),
  "css-formatter": { input: "text", sample: CSS_SAMPLE.replace(/\s+/g, " "), run: async ({ text }) => ({ text: await beautify(text, "css") }) },
  "css-minifier": plainText(CSS_SAMPLE, W.minifyCss),
  "xml-formatter": { input: "text", sample: XML_SAMPLE, fields: [{ key: "mode", label: "Output", type: "select", choices: [["format", "Format"], ["minify", "Minify"]] }], run: ({ text, o }) => {
    const doc = xmlTree(text);
    const declaration = /^\s*(<\?xml[\s\S]*?\?>)/.exec(text)?.[1] ?? "";
    return { text: str(o, "mode") === "minify" ? text.trim().replace(/<!--[\s\S]*?-->/g, "").replace(/>\s+</g, "><") : formatXml(doc, declaration) };
  } },
  "xml-validator": { input: "text", sample: XML_SAMPLE, run: ({ text }) => ({ rows: [["Well-formed", "Yes"], ["Root element", xmlTree(text).documentElement.nodeName], ["Elements", xmlTree(text).querySelectorAll("*").length]] }) },
  // Encodings
  "hex-encoder": codec("hex-encoder", "Hello"),
  "hex-decoder": codec("hex-decoder", "48 65 6c 6c 6f", "decode"),
  "binary-converter": codec("binary-converter", "Hello"),
  "ascii-converter": codec("ascii-converter", "Hello"),
  "octal-converter": codec("octal-converter", "Hello"),
  "unicode-converter": codec("unicode-converter", "Café"),
  "code-point-converter": codec("code-point-converter", "Café"),
  "base32-encoder": codec("base32-encoder", "Hello"),
  rot13: plainText("Hello", (s) => TEXT_TOOLS.rot13(s, {}).text),
  "morse-code": codec("morse-code", "SOS"),
  "unicode-inspector": shared("unicode-inspector", "é😀"),
  "url-encoder": codec("url-encoder", "tea & cake"),
  "url-decoder": codec("url-decoder", "tea%20%26%20cake", "decode"),
  base64: { ...codec("url-encoder", "Hello"), run: ({ text, o }) => ({ text: base64Text(text, str(o, "dir")) }) },
  "base64-decode": { ...codec("url-encoder", "SGVsbG8=", "decode"), run: ({ text, o }) => ({ text: base64Text(text, str(o, "dir")) }) },
  "image-to-base64": { input: "files", accept: "image/*", run: async ({ files }) => ({ text: `data:${files[0].type || "application/octet-stream"};base64,${b64(await files[0].arrayBuffer())}` }) },
  // Web addresses and networks
  "url-parser": shared("url-parser", "https://example.com/shop?item=tea&size=2#reviews"),
  "url-cleaner": shared("url-cleaner", "https://example.com/?item=tea&utm_source=mail&fbclid=123"),
  "utm-cleaner": shared("utm-cleaner", "https://example.com/?item=tea&utm_source=mail"),
  "query-string-parser": shared("query-string-parser", "?item=tea&size=2"),
  "query-string-builder": shared("query-string-builder", "item=green tea\nsize=2", [{ key: "url", label: "Add to this URL (optional)" }]),
  "utm-builder": { ...shared("utm-builder", "https://example.com/launch", [{ key: "source", label: "Source", value: "newsletter" }, { key: "medium", label: "Medium", value: "email" }, { key: "campaign", label: "Campaign", value: "launch" }, { key: "term", label: "Term (optional)" }, { key: "content", label: "Content (optional)" }]), label: "Page URL" },
  "subnet-calculator": shared("subnet-calculator", "192.168.10.42/24"),
  "cidr-splitter": shared("cidr-splitter", "10.0.0.0/24", [{ key: "prefix", label: "New prefix length", type: "number", value: 26, min: 0, max: 32 }]),
  "ip-range-to-cidr": shared("ip-range-to-cidr", "10.0.0.1 - 10.0.0.20"),
  "ipv6-calculator": shared("ipv6-calculator", "2001:db8::1/64"),
  "ip-converter": shared("ip-converter", "192.168.1.1"),
  "jwt-decoder": shared("jwt-decoder", "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJ1c2VyLTEiLCJyb2xlIjoiZWRpdG9yIn0.c2lnbmF0dXJl"),
  "jwt-inspect": shared("jwt-inspect", "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJ1c2VyLTEiLCJyb2xlIjoiZWRpdG9yIn0.c2lnbmF0dXJl"),
  // Writing
  "text-redactor": shared("text-redactor", "Mail ada@example.com or call +91 98765 43210. Card 4111 1111 1111 1111.", [{ key: "names", label: "Names to remove, separated by commas" }], (o) => ({ ...o, names: str(o, "names").split(",") })),
  "slug-generator": shared("slug-generator", "Ten Tips for Better Tea"),
  "case-converter": caseForm("camel"),
  "camel-case": caseForm("camel"),
  "pascal-case": caseForm("pascal"),
  "snake-case": caseForm("snake"),
  "kebab-case": caseForm("kebab"),
  "constant-case": caseForm("screamingSnake"),
  "dot-case": caseForm("dot"),
  "path-case": caseForm("path"),
  lowercase: caseForm("lower"),
  uppercase: caseForm("upper"),
  "title-case": caseForm("title"),
  "sentence-case": caseForm("sentence"),
  "text-cleaner": cleanForm("trimLines"),
  "remove-duplicate-lines": cleanForm("dedupeLines"),
  "sort-lines": cleanForm("sortNatural"),
  "reverse-lines": cleanForm("reverseLines"),
  "remove-empty-lines": cleanForm("removeEmptyLines"),
  "extract-urls": cleanForm("urls"),
  "extract-emails": cleanForm("emails"),
  "extract-hashtags": cleanForm("hashtags"),
  "extract-mentions": cleanForm("mentions"),
  "extract-numbers": cleanForm("numbers"),
  "extract-phone-numbers": cleanForm("phones"),
  "shuffle-lines": cleanForm("shuffleLines"),
  "trim-whitespace": cleanForm("trimLines"),
  "remove-extra-spaces": cleanForm("collapseSpaces"),
  "strip-html-tags": { ...cleanForm("stripHtml"), sample: HTML_SAMPLE },
  "smart-quotes": cleanForm("smartQuotesToStraight"),
  "fancy-text-generator": fancyForm("bold"),
  "bold-text-generator": fancyForm("bold"),
  "italic-text-generator": fancyForm("italic"),
  "cursive-text-generator": fancyForm("script"),
  "strikethrough-text": fancyForm("strikethrough"),
  "upside-down-text": fancyForm("upside-down"),
  "small-caps-text": fancyForm("small-caps"),
  "bubble-text": fancyForm("circled"),
  "fancy-to-plain-text": plainText("𝐇𝐞𝐥𝐥𝐨 ⓣⓗⓔⓡⓔ", W.plain),
  "diff-checker": diffForm((s) => s, "red\ngreen\nblue", "red\nyellow\nblue"),
  "text-diff": diffForm((s) => s, "red\ngreen\nblue", "red\nyellow\nblue"),
  "markdown-diff": diffForm((s) => s, "# Title\n\nFirst draft", "# Title\n\nSecond draft"),
  "json-diff": diffForm(sortedJson, '{ "a": 1, "b": 2 }', '{ "b": 3, "a": 1 }'),
  "duplicate-word-finder": {
    input: "text",
    sample: "The the team shipped. The launch went well, and the launch page is live.",
    run: ({ text }) => {
      const doubled = [...text.matchAll(/(?<![\p{L}\p{N}])([\p{L}\p{N}'’]+)\s+\1(?![\p{L}\p{N}])/giu)].map((m) => m[0]);
      const used = byCount(tally(tokens(text).filter((w) => !FILLER.has(w)))).slice(0, 100);
      return { text: [doubled.length ? `Accidental doubles\n${doubled.join("\n")}` : "No accidental doubles", used.length ? `Repeated words\n${used.map(([w, n]) => `${n}  ${w}`).join("\n")}` : "No other repeated words"].join("\n\n"), summary: "Common words such as “the” and “and” are left out of the second list." };
    },
  },
  "repeated-phrase-finder": {
    input: "text",
    sample: "At the end of the day we ship. At the end of the week we rest.",
    fields: [{ key: "min", label: "Words in a phrase", type: "number", value: 3, min: 2, max: 10 }],
    run: ({ text, o }) => {
      const size = num(o, "min", 3);
      if (!Number.isInteger(size) || size < 2 || size > 10) fail("Choose from 2 to 10 words.");
      const phrases = text.split(/[.!?\n]+/).flatMap((s) => tokens(s).flatMap((_, i, w) => (i + size <= w.length ? [w.slice(i, i + size).join(" ")] : [])));
      const list = byCount(tally(phrases));
      return { text: list.map(([p, n]) => `${n}  ${p}`).join("\n") || "No repeated phrases" };
    },
  },
  "social-character-counter": {
    input: "text",
    sample: "We just launched! https://example.com",
    run: ({ text }) => {
      const length = Array.from(text).length;
      // X counts every link as 23 characters and most emoji and Asian characters as 2.
      const x = Array.from(text.replace(/https?:\/\/\S+/g, "x".repeat(23)).replace(new RegExp("\\p{RGI_Emoji}", "gv"), "xx")).reduce((n, c) => n + (/[\u0000-\u10ff\u2000-\u200d\u2010-\u201f\u2032-\u2037]/.test(c) ? 1 : 2), 0);
      return { rows: LIMITS.map(([name, max], i) => {
        const n = i ? length : x;
        return [name, `${n} / ${max}${n > max ? ` (${n - max} over)` : ""}`];
      }) };
    },
  },
  "caption-formatter": { input: "text", sample: "New drop today\n\nTap the link #tea #Tea #launch", run: ({ text }) => {
    const seen = new Set<string>();
    const body = text.replace(/[ \t]*#[\p{L}\p{M}\p{N}_]+/gu, (t) => (seen.add(t.trim().toLowerCase()), "")).trim();
    return { text: keepBreaks(body) + (seen.size ? `\n\u2800\n${[...seen].join(" ")}` : ""), summary: `${seen.size} unique hashtag(s) moved to the end${seen.size > 30 ? ". Instagram allows 30." : ""}` };
  } },
  "line-break-formatter": plainText("First paragraph\n\nSecond paragraph", keepBreaks),
  "hashtag-formatter": { input: "text", label: "Words or phrases, separated by commas or lines", sample: "green tea, slow morning, Green Tea", run: ({ text }) => {
    const tags = text.split(/[,\n]+/).map((s) => (s.match(/[\p{L}\p{M}\p{N}]+/gu) ?? []).map((w) => w[0].toUpperCase() + w.slice(1)).join("")).filter((t) => /\p{L}/u.test(t));
    const unique = [...new Map(tags.map((t) => [t.toLowerCase(), "#" + t])).values()];
    return { text: unique.join(" "), summary: `${unique.length} hashtag(s)` };
  } },
  // Numbers
  "statistics-calculator": statistics("all"),
  "standard-deviation": statistics("deviation"),
  "percentile-calculator": statistics("percentiles"),
  "number-base-converter": {
    input: "none",
    fields: [{ key: "value", label: "Number", value: "2026" }, { key: "from", label: "From base", type: "number", value: 10, min: 2, max: 36 }, { key: "to", label: "To base", type: "number", value: 36, min: 2, max: 36 }],
    run: ({ o }) => {
      const [a, b] = [num(o, "from", 10), num(o, "to", 36)];
      if ([a, b].some((x) => !Number.isInteger(x) || x < 2 || x > 36)) fail("Bases go from 2 to 36.");
      const n = parseBase(str(o, "value"), a);
      return { rows: [...new Map([[2, "Binary"], [8, "Octal"], [10, "Decimal"], [16, "Hexadecimal"]] as [number, string][]).set(b, `Base ${b}`)].map(([base, label]) => [label, n.toString(base).toUpperCase()]) };
    },
  },
  "roman-numerals": {
    input: "none",
    fields: [{ key: "value", label: "Number or Roman numeral", value: "2026" }],
    run: ({ o }) => {
      const s = str(o, "value").trim().toUpperCase();
      if (/^\d+$/.test(s)) return +s >= 1 && +s <= 3999 ? { rows: [["Roman numeral", W.toRoman(+s)]] } : fail("Roman numerals cover 1 to 3999.");
      const v: Record<string, number> = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 };
      const n = [...s].reduce((sum, c, i) => sum + (v[c] < (v[s[i + 1]] ?? 0) ? -v[c] : v[c]), 0);
      return s && W.toRoman(n) === s ? { rows: [["Number", n]] } : fail(`"${s}" is not a Roman numeral.`);
    },
  },
  "number-to-words": {
    input: "none",
    fields: [{ key: "value", label: "Number", value: "1250.75" }],
    run: ({ o }) => {
      const [, sign, whole, part] = amount(o);
      return { text: `${sign && "minus "}${W.integerWords(BigInt(whole))}${part ? " point " + W.digitWords(part) : ""}` };
    },
  },
  "amount-in-words": {
    input: "none",
    fields: [{ key: "value", label: "Amount", value: "1250.75" }, { key: "currency", label: "Currency", type: "select", choices: Object.keys(CURRENCIES) }],
    run: ({ o }) => {
      const [, sign, whole, part = ""] = amount(o);
      if (sign) fail("Enter a positive amount.");
      if (part.length > 2) fail("Use at most two decimal places.");
      const [one, many, small, smalls] = CURRENCIES[str(o, "currency", "USD")];
      const cents = BigInt(part.padEnd(2, "0"));
      const s = `${W.integerWords(BigInt(whole))} ${BigInt(whole) === 1n ? one : many}${cents ? ` and ${W.integerWords(cents)} ${cents === 1n ? small : smalls}` : ""} only`;
      return { text: s[0].toUpperCase() + s.slice(1) };
    },
  },
  "ratio-calculator": ratio,
  "proportion-calculator": ratio,
  "dpi-calculator": {
    input: "none",
    fields: [{ key: "w", label: "Width (px)", type: "number", value: 3000, min: 1 }, { key: "h", label: "Height (px)", type: "number", value: 2400, min: 1 }, { key: "dpi", label: "Print DPI", type: "number", value: 300, min: 1 }],
    run: ({ o }) => {
      const [w, h, dpi] = [num(o, "w", 3000), num(o, "h", 2400), num(o, "dpi", 300)];
      if (Math.min(w, h, dpi) <= 0) fail("Enter numbers above zero.");
      return { rows: [["Print size (in)", `${+(w / dpi).toFixed(2)} × ${+(h / dpi).toFixed(2)}`], ["Print size (cm)", `${+((w / dpi) * 2.54).toFixed(2)} × ${+((h / dpi) * 2.54).toFixed(2)}`], ["Megapixels", +((w * h) / 1e6).toFixed(2)], ...([["A4", 8.27, 11.69], ["8 × 10 in", 8, 10], ["4 × 6 in", 4, 6]] as [string, number, number][]).map(([k, a, b]): [string, string] => [`Pixels for ${k}`, `${Math.ceil(a * dpi)} × ${Math.ceil(b * dpi)}`])] };
    },
  },
  "random-color": { input: "none", again: "Generate again", fields: [{ key: "count", label: "How many", type: "number", value: 5, min: 1, max: 100 }], run: ({ o }) => ({ text: Array.from({ length: Math.min(100, Math.max(1, num(o, "count", 5))) }, () => color("#" + randomInt(0x1000000).toString(16).padStart(6, "0"))).join("\n") }) },
  "random-name": { input: "none", again: "Generate again", fields: [{ key: "count", label: "How many", type: "number", value: 5, min: 1, max: 100 }], run: ({ o }) => ({ text: Array.from({ length: Math.min(100, Math.max(1, num(o, "count", 5))) }, () => {
    const name = fakeName();
    return `${name}  (${name.toLowerCase().replace(" ", ".")}${randomInt(90) + 10})`;
  }).join("\n") }) },
};

/** Instagram and LinkedIn drop empty lines, so each one gets an invisible character. */
function keepBreaks(s: string) {
  return s.split(/\r?\n/).map((l) => l.trimEnd() || "\u2800").join("\n");
}
function base64Text(text: string, dir: string) {
  if (dir !== "decode") return b64(new TextEncoder().encode(text));
  const s = text.trim().replace(/^data:[^,]*;base64,/, "").replace(/\s/g, "").replace(/-/g, "+").replace(/_/g, "/");
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(Uint8Array.from(atob(s), (c) => c.charCodeAt(0)));
  } catch {
    return fail("That is not Base64 text.");
  }
}
