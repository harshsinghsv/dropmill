// Text and data tools. No Node-only imports, so the web app can share this module.
// Every tool id has its own handler. Handlers return { text, summary? } or throw with a message the caller can act on.
import * as yaml from "js-yaml";
import Papa from "papaparse";

const out = (text, summary) => ({ text, summary });
const json = (value, summary) => out(JSON.stringify(value, null, 2), summary);
const fail = (message) => {
  throw new Error(message);
};
const need = (text, what = "input_text or input_file") => (text.trim() ? text : fail(`Provide ${what}.`));

function parseJson(text) {
  try {
    return JSON.parse(need(text, "JSON in input_text or input_file").replace(/^\uFEFF/, ""));
  } catch (e) {
    return fail(`Invalid JSON: ${e.message}`);
  }
}
const isObject = (v) => v !== null && typeof v === "object" && !Array.isArray(v);

// ---------- JSON ----------
function sortKeys(v) {
  if (Array.isArray(v)) return v.map(sortKeys);
  if (!isObject(v)) return v;
  return Object.fromEntries(
    Object.keys(v)
      .sort()
      .map((k) => [k, sortKeys(v[k])]),
  );
}

function flatten(value, { arrays = true } = {}) {
  const result = new Map();
  const walk = (v, path) => {
    const nested = isObject(v) || (arrays && Array.isArray(v));
    const entries = nested ? Object.entries(v) : [];
    if (entries.length) return entries.forEach(([k, x]) => walk(x, path === null ? k : `${path}.${k}`));
    if (result.has(path)) fail(`Two values share the path "${path}", because a key contains a dot.`);
    result.set(path, v);
  };
  if (!isObject(value) && !Array.isArray(value)) fail("Provide a JSON object or array.");
  walk(value, null);
  result.delete(null);
  return Object.fromEntries(result);
}

function unflatten(flat) {
  if (!isObject(flat)) fail("Provide a JSON object with dot-path keys.");
  const root = new Map();
  for (const [path, v] of Object.entries(flat)) {
    const parts = path.split(".");
    let node = root;
    parts.forEach((p, i) => {
      if (i === parts.length - 1) {
        if (node.has(p)) fail(`"${path}" conflicts with another key.`);
        node.set(p, v);
      } else {
        if (!node.has(p)) node.set(p, new Map());
        node = node.get(p);
        if (!(node instanceof Map)) fail(`"${path}" conflicts with another key.`);
      }
    });
  }
  const build = (node) => {
    if (!(node instanceof Map)) return node;
    const keys = [...node.keys()];
    if (keys.length && keys.every((_, i) => node.has(String(i)))) return keys.map((_, i) => build(node.get(String(i))));
    return Object.fromEntries([...node].map(([k, v]) => [k, build(v)]));
  };
  return build(root);
}

function jsonPath(data, path) {
  const src = String(path).trim();
  if (!src.startsWith("$")) fail('options.path must start with "$", such as $.items[*].name.');
  let rest = src.slice(1);
  let nodes = [data];
  const children = (v) => (v !== null && typeof v === "object" ? Object.values(v) : []);
  const descend = (v) => [v, ...children(v).flatMap(descend)];
  const get = (v, key) => (v !== null && typeof v === "object" && Object.hasOwn(v, key) ? [v[key]] : []);
  while (rest) {
    let m;
    if ((m = /^\.\.(?=[\w$*[])/.exec(rest))) {
      nodes = nodes.flatMap(descend);
      rest = rest.slice(2);
      if (!rest.startsWith("[")) rest = "." + rest;
    } else if ((m = /^(?:\.\*|\[\*\])/.exec(rest))) {
      nodes = nodes.flatMap(children);
      rest = rest.slice(m[0].length);
    } else if ((m = /^\.([\p{L}\p{N}_$-]+)/u.exec(rest)) || (m = /^\['([^']*)'\]/.exec(rest)) || (m = /^\["([^"]*)"\]/.exec(rest))) {
      nodes = nodes.flatMap((v) => get(v, m[1]));
      rest = rest.slice(m[0].length);
    } else if ((m = /^\[(-?\d+)\]/.exec(rest))) {
      nodes = nodes.flatMap((v) => (Array.isArray(v) ? get(v, String(+m[1] < 0 ? v.length + +m[1] : +m[1])) : []));
      rest = rest.slice(m[0].length);
    } else if ((m = /^\[\?\(\s*@((?:\.[\w$-]+)+)\s*(?:(==|!=|>=|<=|>|<)\s*('[^']*'|"[^"]*"|-?\d+(?:\.\d+)?|true|false|null)\s*)?\)\]/.exec(rest))) {
      const keys = m[1].slice(1).split(".");
      const want = m[3] === undefined ? undefined : /^['"]/.test(m[3]) ? m[3].slice(1, -1) : JSON.parse(m[3]);
      const test = (item) => {
        const [v] = keys.reduce((vs, k) => vs.flatMap((x) => get(x, k)), [item]);
        if (!m[2]) return v !== undefined;
        if (m[2] === "==") return v === want;
        if (m[2] === "!=") return v !== want;
        if (typeof v !== typeof want || v === null) return false;
        return m[2] === ">" ? v > want : m[2] === "<" ? v < want : m[2] === ">=" ? v >= want : v <= want;
      };
      nodes = nodes.flatMap((v) => children(v).filter(test));
      rest = rest.slice(m[0].length);
    } else fail(`Unsupported JSONPath near "${rest}".`);
  }
  return nodes;
}

// ---------- Schema inference (looks at every sample, not only the first) ----------
function infer(values) {
  const kinds = new Set(
    values.map((v) =>
      v === null ? "null" : Array.isArray(v) ? "array" : typeof v === "number" ? (Number.isInteger(v) ? "integer" : "number") : typeof v,
    ),
  );
  if (kinds.has("number")) kinds.delete("integer");
  const node = { kinds, nullable: kinds.delete("null"), fields: [], items: null };
  const objects = values.filter(isObject);
  if (objects.length) {
    for (const key of new Set(objects.flatMap(Object.keys))) {
      const present = objects.filter((o) => Object.hasOwn(o, key));
      node.fields.push({ key, optional: present.length < objects.length, node: infer(present.map((o) => o[key])) });
    }
  }
  if (kinds.has("array")) node.items = infer(values.filter(Array.isArray).flat());
  return node;
}
const ident = (k) => (/^[A-Za-z_$][\w$]*$/.test(k) ? k : JSON.stringify(k));
const pad = (n) => "  ".repeat(n);

function tsType(n, d = 0) {
  const parts = [...n.kinds].map((k) => {
    if (k === "integer") return "number";
    if (k === "array") {
      const item = tsType(n.items, d);
      return item.includes(" | ") ? `(${item})[]` : `${item}[]`;
    }
    if (k !== "object") return k;
    if (!n.fields.length) return "Record<string, unknown>";
    return `{\n${n.fields.map((f) => `${pad(d + 1)}${ident(f.key)}${f.optional ? "?" : ""}: ${tsType(f.node, d + 1)};`).join("\n")}\n${pad(d)}}`;
  });
  if (n.nullable) parts.push("null");
  return parts.join(" | ") || "unknown";
}

function zodType(n, d = 0) {
  const parts = [...n.kinds].map((k) => {
    if (k === "integer" || k === "number") return "z.number()";
    if (k === "array") return `z.array(${zodType(n.items, d)})`;
    if (k !== "object") return `z.${k}()`;
    if (!n.fields.length) return "z.record(z.string(), z.unknown())";
    return `z.object({\n${n.fields.map((f) => `${pad(d + 1)}${ident(f.key)}: ${zodType(f.node, d + 1)}${f.optional ? ".optional()" : ""},`).join("\n")}\n${pad(d)}})`;
  });
  if (!parts.length) return n.nullable ? "z.null()" : "z.unknown()";
  return (parts.length > 1 ? `z.union([${parts.join(", ")}])` : parts[0]) + (n.nullable ? ".nullable()" : "");
}

function jsonSchema(n) {
  const list = [...n.kinds, ...(n.nullable ? ["null"] : [])];
  const s = list.length ? { type: list.length === 1 ? list[0] : list } : {};
  if (n.kinds.has("object")) {
    s.properties = Object.fromEntries(n.fields.map((f) => [f.key, jsonSchema(f.node)]));
    const required = n.fields.filter((f) => !f.optional).map((f) => f.key);
    if (required.length) s.required = required;
  }
  if (n.items) s.items = jsonSchema(n.items);
  return s;
}

const PY_RESERVED = new Set("False None True and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield".split(" "));
function pydantic(root, name) {
  const classes = [];
  const used = new Set();
  const claim = (raw) => {
    const base = raw.replace(/[^A-Za-z0-9]+(.)?/g, (_, c) => (c ?? "").toUpperCase()).replace(/^(\d|$)/, "Model$1");
    let n = base[0].toUpperCase() + base.slice(1);
    for (let i = 2; used.has(n); i++) n = base + i;
    used.add(n);
    return n;
  };
  const type = (n, hint) => {
    const parts = [...n.kinds].map((k) => {
      if (k === "object") return n.fields.length ? model(n, hint) : "dict[str, Any]";
      if (k === "array") return `list[${type(n.items, hint + "Item")}]`;
      return { integer: "int", number: "float", string: "str", boolean: "bool" }[k];
    });
    if (n.nullable) parts.push("None");
    return parts.join(" | ") || "Any";
  };
  const model = (n, hint) => {
    const cls = claim(hint);
    const taken = new Set();
    const lines = n.fields.map((f) => {
      const ok = /^[A-Za-z]\w*$/.test(f.key) && !PY_RESERVED.has(f.key);
      let field = ok ? f.key : f.key.replace(/\W+/g, "_").replace(/^_+/, "").replace(/^(\d|$)/, "field_$1") + (PY_RESERVED.has(f.key) ? "_" : "");
      while (taken.has(field)) field += "_";
      taken.add(field);
      let t = type(f.node, cls + "_" + f.key);
      if (f.optional && !f.node.nullable) t += " | None";
      if (!ok) return `    ${field}: ${t} = Field(${f.optional ? "default=None, " : ""}alias=${JSON.stringify(f.key)})`;
      return `    ${field}: ${t}${f.optional ? " = None" : ""}`;
    });
    classes.push(`class ${cls}(BaseModel):\n${lines.join("\n")}`);
    return cls;
  };
  model(root, name);
  const body = classes.join("\n\n\n");
  return `from typing import Any\n\nfrom pydantic import BaseModel${body.includes("Field(") ? ", Field" : ""}\n\n\n${body}`;
}

function recordShape(value) {
  const samples = Array.isArray(value) ? value : [value];
  if (!samples.length || !samples.every(isObject) || !samples.some((s) => Object.keys(s).length))
    fail("Provide a JSON object, or an array of objects, with at least one field.");
  return infer(samples);
}

function schemas(value, name) {
  if (!/^[A-Za-z_]\w*$/.test(name)) fail("options.name must be a simple name such as Customer.");
  const shape = recordShape(value);
  const columns = shape.fields.map((f) => {
    const k = [...f.node.kinds];
    const t = k.length !== 1 ? (k.length ? "JSONB" : "TEXT") : { integer: "BIGINT", number: "DOUBLE PRECISION", boolean: "BOOLEAN", string: "TEXT" }[k[0]] ?? "JSONB";
    return `  ${sqlName(f.key, "postgres")} ${t}${f.optional || f.node.nullable ? "" : " NOT NULL"}`;
  });
  return {
    zod: `import { z } from "zod";\n\nexport const ${name}Schema = ${zodType(shape)};\nexport type ${name} = z.infer<typeof ${name}Schema>;`,
    typescript: `export interface ${name} ${tsType(shape)}`,
    pydantic: pydantic(shape, name),
    sql: `CREATE TABLE ${sqlName(name.toLowerCase() + "s", "postgres")} (\n${columns.join(",\n")}\n);`,
  };
}

// ---------- CSV ----------
const DELIMITERS = { comma: ",", csv: ",", semicolon: ";", tab: "\t", tsv: "\t", pipe: "|" };
const delimiter = (v) => {
  const d = DELIMITERS[String(v).toLowerCase()] ?? v;
  return [",", ";", "\t", "|"].includes(d) ? d : fail("Use comma, semicolon, tab or pipe as the delimiter.");
};

function readCsv(text, from) {
  const parsed = Papa.parse(need(text, "CSV in input_text or input_file").replace(/^\uFEFF/, ""), {
    skipEmptyLines: "greedy",
    ...(from ? { delimiter: delimiter(from) } : {}),
  });
  const [head = [], ...rows] = parsed.data;
  const names = head.map((h, i) => h.trim() || `Column ${i + 1}`);
  const problems = parsed.errors.filter((e) => e.type !== "Delimiter").map((e) => e.message);
  rows.forEach((r, i) => {
    if (r.length !== names.length) problems.push(`Data row ${i + 1} has ${r.length} fields; the header has ${names.length}.`);
  });
  const repeated = [...new Set(names.filter((n, i) => names.indexOf(n) !== i))];
  if (repeated.length) problems.push(`Repeated column names: ${repeated.join(", ")}.`);
  return { names, rows, problems, delimiter: parsed.meta.delimiter };
}
function csv(text, from) {
  const t = readCsv(text, from);
  if (t.problems.length) fail(`CSV problem: ${t.problems.slice(0, 3).join(" ")}`);
  return t;
}
const writeCsv = (names, rows, d = ",") => Papa.unparse([names, ...rows], { delimiter: d, newline: "\n" });
const toObjects = ({ names, rows }) => rows.map((r) => Object.fromEntries(names.map((n, i) => [n, r[i]])));
function columnIndex(names, wanted) {
  const i = names.indexOf(String(wanted));
  return wanted !== undefined && i >= 0 ? i : fail(`Set options.column to one of: ${names.join(", ")}.`);
}
const isNumber = (s) => /^-?(?:0|[1-9]\d*)(?:\.\d+)?$/.test(s) && s.replace(/\D/g, "").length <= 15;

function profileCsv(text) {
  const { names, rows } = csv(text);
  return {
    rows: rows.length,
    columns: names.map((name, i) => {
      const filled = rows.map((r) => r[i].trim()).filter(Boolean);
      const base = { name, filled: filled.length, missing: rows.length - filled.length, unique: new Set(filled).size };
      if (!filled.length || !filled.every(isNumber)) return { ...base, type: filled.length ? "text" : "empty" };
      const n = filled.map(Number).sort((a, b) => a - b);
      const mid = n.length >> 1;
      return {
        ...base,
        type: "number",
        min: n[0],
        max: n.at(-1),
        mean: Number((n.reduce((s, x) => s + x, 0) / n.length).toFixed(6)),
        median: n.length % 2 ? n[mid] : (n[mid - 1] + n[mid]) / 2,
      };
    }),
  };
}

function dedupe(rows) {
  const seen = new Set();
  return rows.filter((r) => {
    const key = JSON.stringify(r);
    return !seen.has(key) && seen.add(key);
  });
}

// ---------- SQL ----------
function sqlName(name, dialect) {
  if (dialect === "mysql") return "`" + name.replaceAll("`", "``") + "`";
  if (dialect === "sqlserver") return "[" + name.replaceAll("]", "]]") + "]";
  const reserved = /^(all|and|as|asc|check|column|create|default|delete|desc|distinct|end|from|group|in|index|insert|into|join|key|limit|not|null|on|or|order|primary|references|select|table|then|to|union|unique|update|user|using|values|when|where|with)$/;
  return /^[a-z_][a-z0-9_]*$/.test(name) && !reserved.test(name) ? name : `"${name.replaceAll('"', '""')}"`;
}
function sqlValue(v, dialect) {
  if (v === null || v === undefined) return "NULL";
  if (typeof v === "number") return String(v);
  if (typeof v === "boolean") return dialect === "sqlserver" || dialect === "sqlite" ? (v ? "1" : "0") : v ? "TRUE" : "FALSE";
  let s = (typeof v === "object" ? JSON.stringify(v) : String(v)).replaceAll("'", "''");
  if (dialect === "mysql") s = s.replaceAll("\\", "\\\\");
  return (dialect === "sqlserver" ? "N'" : "'") + s + "'";
}
/** CSV cells become numbers only when the whole column is plainly numeric, so ZIP codes keep their zeros. */
function typedCsv(text) {
  const t = csv(text);
  const numeric = t.names.map((_, i) => {
    const filled = t.rows.map((r) => r[i].trim()).filter(Boolean);
    return filled.length > 0 && filled.every(isNumber);
  });
  return t.rows.map((r) => Object.fromEntries(t.names.map((n, i) => [n, r[i].trim() === "" ? null : numeric[i] ? Number(r[i]) : r[i]])));
}
function tableRows(text, kind) {
  if (kind !== "csv" && /^\s*[[{]/.test(text)) {
    const v = parseJson(text);
    const rows = Array.isArray(v) ? v : [v];
    if (!rows.length || !rows.every(isObject)) fail("Provide a JSON array of objects.");
    return rows;
  }
  if (kind === "json") fail("Provide a JSON array of objects.");
  const rows = typedCsv(text);
  return rows.length ? rows : fail("The CSV has a header but no data rows.");
}
function sqlInsert(text, o, kind) {
  const dialect = String(o.dialect ?? "postgres").toLowerCase().replace("postgresql", "postgres").replace(/^mssql$/, "sqlserver");
  if (!["postgres", "mysql", "sqlite", "sqlserver"].includes(dialect)) fail("options.dialect must be postgres, mysql, sqlite or sqlserver.");
  const rows = tableRows(text, kind);
  const cols = [...new Set(rows.flatMap(Object.keys))];
  const table = sqlName(String(o.table ?? "data"), dialect);
  const parts = [];
  if (o.create ?? kind === "csv") {
    const types = {
      postgres: ["BIGINT", "DOUBLE PRECISION", "BOOLEAN", "TEXT"],
      mysql: ["BIGINT", "DOUBLE", "BOOLEAN", "TEXT"],
      sqlite: ["INTEGER", "REAL", "INTEGER", "TEXT"],
      sqlserver: ["BIGINT", "FLOAT", "BIT", "NVARCHAR(MAX)"],
    }[dialect];
    const typeOf = (c) => {
      const k = [...infer(rows.map((r) => r[c] ?? null)).kinds];
      const i = k.length === 1 ? ["integer", "number", "boolean"].indexOf(k[0]) : -1;
      return types[i < 0 ? 3 : i];
    };
    parts.push(`CREATE TABLE ${table} (\n${cols.map((c) => `  ${sqlName(c, dialect)} ${typeOf(c)}`).join(",\n")}\n);`);
  }
  for (let i = 0; i < rows.length; i += 500) {
    const values = rows.slice(i, i + 500).map((r) => `  (${cols.map((c) => sqlValue(r[c], dialect)).join(", ")})`);
    parts.push(`INSERT INTO ${table} (${cols.map((c) => sqlName(c, dialect)).join(", ")}) VALUES\n${values.join(",\n")};`);
  }
  return out(parts.join("\n\n"), `${rows.length} rows, ${cols.length} columns (${dialect})`);
}

/** Small SELECT engine. Anything it does not understand is an error, never a wrong answer. */
export function querySql(rows, query) {
  const m = /^\s*select\s+([\s\S]+?)\s+from\s+\w+(?:\s+where\s+([\s\S]+?))?(?:\s+order\s+by\s+("[^"]+"|\w+)(?:\s+(asc|desc))?)?(?:\s+limit\s+(\d+))?\s*;?\s*$/i.exec(query);
  if (!m) fail("Supported SQL: SELECT columns or COUNT/SUM/AVG/MIN/MAX FROM data [WHERE a > 1 AND b = 'x'] [ORDER BY col ASC|DESC] [LIMIT n].");
  const cols = [...new Set(rows.flatMap(Object.keys))];
  const column = (raw) => {
    const name = raw.trim().replace(/^"(.*)"$/, "$1");
    return cols.find((c) => c === name) ?? cols.find((c) => c.toLowerCase() === name.toLowerCase()) ?? fail(`Unknown column "${name}". Columns: ${cols.join(", ")}.`);
  };
  let result = rows;
  if (m[2]) {
    const tokens = m[2].match(/'(?:[^']|'')*'|"[^"]+"|<>|!=|>=|<=|[=<>]|-?\d+(?:\.\d+)?(?!\w)|\w+|\S/g);
    const tests = [];
    for (let i = 0; i < tokens.length; i += 4) {
      const [col, op, val, join] = tokens.slice(i, i + 4);
      if (val === undefined || !/^(?:=|!=|<>|>=|<=|>|<|like)$/i.test(op) || (join && !/^and$/i.test(join)) || (join && i + 4 >= tokens.length))
        fail("WHERE supports conditions such as price > 10 AND name LIKE 'A%', joined with AND.");
      const quoted = /^'/.test(val);
      if (!quoted && !/^-?\d/.test(val)) fail(`Put text values in single quotes: '${val}'.`);
      const want = quoted ? val.slice(1, -1).replaceAll("''", "'") : Number(val);
      const key = column(col);
      const like = /^like$/i.test(op) && new RegExp("^" + String(want).replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replaceAll("%", "[\\s\\S]*").replaceAll("_", "[\\s\\S]") + "$", "i");
      tests.push((r) => {
        const v = r[key];
        if (v === null || v === undefined) return false;
        if (like) return like.test(String(v));
        const [a, b] = typeof want === "number" ? [typeof v === "boolean" || v === "" ? NaN : Number(v), want] : [String(v), want];
        return op === "=" ? a === b : op === "!=" || op === "<>" ? a !== b : op === ">" ? a > b : op === "<" ? a < b : op === ">=" ? a >= b : a <= b;
      });
    }
    result = result.filter((r) => tests.every((t) => t(r)));
  }
  const select = m[1].match(/(?:[^,(]|\([^)]*\))+/g).map((s) => s.trim());
  const aggregates = select.map((s) => /^(count|sum|avg|min|max)\s*\(\s*(\*|"[^"]+"|\w+)\s*\)(?:\s+as\s+(\w+))?$/i.exec(s));
  if (aggregates.some(Boolean)) {
    if (!aggregates.every(Boolean)) fail("GROUP BY is not supported, so do not mix plain columns with COUNT, SUM, AVG, MIN or MAX.");
    if (m[3]) fail("ORDER BY has no effect on a single summary row. Remove it.");
    return [
      Object.fromEntries(
        aggregates.map(([, fn, target, alias]) => {
          const f = fn.toLowerCase();
          if (target === "*") return [alias ?? "count", f === "count" ? result.length : fail(`${fn}(*) is not valid.`)];
          const key = column(target);
          const values = result.map((r) => r[key]).filter((v) => v !== null && v !== undefined);
          const label = alias ?? `${f}(${key})`;
          if (f === "count") return [label, values.length];
          if (!values.length) return [label, null];
          if (!values.every((v) => typeof v === "number")) fail(`${fn} needs a numeric column; "${key}" contains text.`);
          const sum = values.reduce((s, x) => s + x, 0);
          return [label, f === "sum" ? sum : f === "avg" ? sum / values.length : values.reduce((a, b) => (f === "min" ? Math.min(a, b) : Math.max(a, b)))];
        }),
      ),
    ];
  }
  if (m[3]) {
    const key = column(m[3]);
    const dir = /desc/i.test(m[4] ?? "") ? -1 : 1;
    result = [...result].sort((a, b) => {
      const [x, y] = [a[key] ?? null, b[key] ?? null];
      if (x === null || y === null) return x === y ? 0 : x === null ? 1 : -1;
      return dir * (typeof x === "number" && typeof y === "number" ? x - y : String(x).localeCompare(String(y)));
    });
  }
  if (m[5]) result = result.slice(0, Number(m[5]));
  const picked = select.flatMap((s) => {
    if (s === "*") return cols.map((c) => [c, c]);
    const a = /^("[^"]+"|\w+)(?:\s+as\s+(\w+))?$/i.exec(s) ?? fail(`Unsupported column "${s}".`);
    const c = column(a[1]);
    return [[a[2] ?? c, c]];
  });
  return result.map((r) => Object.fromEntries(picked.map(([label, c]) => [label, r[c] ?? null])));
}

// ---------- Encodings ----------
const bytesOf = (s) => new TextEncoder().encode(s);
const textOf = (bytes) => {
  try {
    return new TextDecoder("utf-8", { fatal: true, ignoreBOM: true }).decode(Uint8Array.from(bytes));
  } catch {
    return fail("The decoded bytes are not UTF-8 text. For binary data, use base64-decode with output_file.");
  }
};
const MORSE = Object.fromEntries(
  "A.- B-... C-.-. D-.. E. F..-. G--. H.... I.. J.--- K-.- L.-.. M-- N-. O--- P.--. Q--.- R.-. S... T- U..- V...- W.-- X-..- Y-.-- Z--.. 0----- 1.---- 2..--- 3...-- 4....- 5..... 6-.... 7--... 8---.. 9----. ?..--.. !-.-.-- /-..-. @.--.-. :---... '.----. =-...- +.-.-. (-.--. )-.--.- &.-... \".-..-. ,--..--"
    .split(" ")
    .map((s) => [s[0], s.slice(1)])
    .concat([[".", ".-.-.-"], ["-", "-....-"]]),
);
const B32 = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";

function splitBytes(text, base, width, digits) {
  const clean = text.trim().replace(/\b0[xbo]/gi, "");
  const chunks = /[\s,]/.test(clean) ? clean.split(/[\s,]+/).filter(Boolean) : width && clean.length % width === 0 ? clean.match(new RegExp(`.{${width}}`, "g")) : [clean];
  return chunks.flatMap((c) => {
    const parts = base === 16 && c.length > 2 && c.length % 2 === 0 ? c.match(/../g) : [c];
    return parts.map((p) => {
      const n = digits.test(p) ? parseInt(p, base) : NaN;
      return n <= 255 ? n : fail(`"${p}" is not a valid byte.`);
    });
  });
}

const CODECS = {
  hex: [(s) => Array.from(bytesOf(s), (b) => b.toString(16).padStart(2, "0")).join(" "), (s) => textOf(splitBytes(s, 16, 2, /^[0-9a-f]{1,2}$/i))],
  binary: [(s) => Array.from(bytesOf(s), (b) => b.toString(2).padStart(8, "0")).join(" "), (s) => textOf(splitBytes(s, 2, 8, /^[01]{1,8}$/))],
  decimal: [(s) => Array.from(bytesOf(s)).join(" "), (s) => textOf(splitBytes(s, 10, 0, /^\d{1,3}$/))],
  octal: [(s) => Array.from(bytesOf(s), (b) => b.toString(8).padStart(3, "0")).join(" "), (s) => textOf(splitBytes(s, 8, 3, /^[0-7]{1,3}$/))],
  "unicode-escape": [
    (s) => s.replace(/[\s\S]/g, (c) => "\\u" + c.charCodeAt(0).toString(16).padStart(4, "0")),
    (s) =>
      s.replace(/\\u\{([0-9a-f]{1,6})\}|\\u([0-9a-f]{4})/gi, (all, long, short) => {
        const n = parseInt(long ?? short, 16);
        return n > 0x10ffff ? fail(`${all} is not a valid code point.`) : long ? String.fromCodePoint(n) : String.fromCharCode(n);
      }),
  ],
  codepoints: [
    (s) => Array.from(s, (c) => "U+" + c.codePointAt(0).toString(16).toUpperCase().padStart(4, "0")).join(" "),
    (s) =>
      s
        .trim()
        .split(/[\s,]+/)
        .map((c) => {
          const n = /^U\+[0-9a-f]{1,6}$/i.test(c) ? parseInt(c.slice(2), 16) : Infinity;
          return n <= 0x10ffff ? String.fromCodePoint(n) : fail(`"${c}" is not a code point such as U+0041.`);
        })
        .join(""),
  ],
  base32: [
    (s) => {
      const bits = Array.from(bytesOf(s), (b) => b.toString(2).padStart(8, "0")).join("");
      const text = (bits.match(/.{1,5}/g) ?? []).map((c) => B32[parseInt(c.padEnd(5, "0"), 2)]).join("");
      return text.padEnd(Math.ceil(text.length / 8) * 8, "=");
    },
    (s) => {
      const clean = s.replace(/[\s=]/g, "").toUpperCase();
      if (!/^[A-Z2-7]*$/.test(clean) || [1, 3, 6].includes(clean.length % 8)) fail("That is not valid Base32.");
      const bits = Array.from(clean, (c) => B32.indexOf(c).toString(2).padStart(5, "0")).join("");
      return textOf((bits.match(/.{8}/g) ?? []).map((b) => parseInt(b, 2)));
    },
  ],
  rot13: Array(2).fill((s) => s.replace(/[a-z]/gi, (c) => String.fromCharCode(((c.charCodeAt(0) & 31) + 12) % 26 + (c <= "Z" ? 65 : 97)))),
  morse: [
    (s) =>
      s
        .trim()
        .toUpperCase()
        .split(/\s+/)
        .map((w) => Array.from(w, (c) => MORSE[c] ?? fail(`Morse code has no symbol for "${c}".`)).join(" "))
        .join(" / "),
    (s) => {
      const back = Object.fromEntries(Object.entries(MORSE).map(([k, v]) => [v, k]));
      return s
        .trim()
        .split(/\s*(?:\/|\n)\s*/)
        .map((w) => w.split(/\s+/).map((c) => back[c] ?? fail(`"${c}" is not Morse code.`)).join(""))
        .join(" ");
    },
  ],
};

export function wantsDecode(o) {
  const v = String(o.dir ?? o.mode ?? "encode").toLowerCase();
  if (/^(decode|dec|.+-dec)$/.test(v)) return true;
  return /^(encode|enc|.+-enc)$/.test(v) ? false : fail('options.dir must be "encode" or "decode".');
}
const codec = (name) => (text, o) => out(CODECS[name][wantsDecode(o) ? 1 : 0](text.length ? text : fail("Provide input_text or input_file.")));

// ---------- URLs ----------
const TRACKING = /^(utm_\w+|fbclid|gclid|gclsrc|dclid|gbraid|wbraid|msclkid|twclid|ttclid|yclid|igshid|igsh|mc_cid|mc_eid|_hsenc|_hsmi|mkt_tok|vero_id|oly_anon_id|oly_enc_id|li_fat_id|s_cid)$/i;
const parseUrl = (s) => {
  try {
    return new URL(s.trim());
  } catch {
    return fail(`"${s.trim().slice(0, 80)}" is not a full URL. Include https://.`);
  }
};
const params = (search) => {
  const result = {};
  for (const [k, v] of search) result[k] = Object.hasOwn(result, k) ? [result[k], v].flat() : v;
  return result;
};
const cleanUrls = (pattern) => (text) => {
  let removed = 0;
  const lines = need(text, "a URL in input_text").trim().split(/\r?\n/).filter((l) => l.trim()).map((line) => {
    const url = parseUrl(line);
    const [base, hash] = line.trim().split(/(?=#)/);
    const [path, query] = base.split(/\?(.*)/s);
    if (!query) return url && line.trim();
    // Filter the raw text so the remaining parameters keep their exact encoding.
    const all = query.split("&");
    const kept = all.filter((p) => !pattern.test(decodeURIComponentSafe(p.split("=")[0])));
    removed += all.length - kept.length;
    return path + (kept.length ? "?" + kept.join("&") : "") + (hash ?? "");
  });
  return out(lines.join("\n"), `Removed ${removed} tracking parameter(s)`);
};
const decodeURIComponentSafe = (s) => {
  try {
    return decodeURIComponent(s);
  } catch {
    return s;
  }
};

// ---------- Networks ----------
const v4 = (s) => {
  const m = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(String(s).trim());
  if (!m || m.slice(1).some((x) => +x > 255)) fail(`"${String(s).trim()}" is not an IPv4 address.`);
  return m.slice(1).reduce((n, x) => n * 256 + +x, 0);
};
const v4s = (n) => [24, 16, 8, 0].map((b) => Math.floor(n / 2 ** b) % 256).join(".");
function cidr(text, example = "192.168.1.0/24") {
  const m = /^([\d.]+)\/(\d{1,2})$/.exec(text.trim());
  if (!m || +m[2] > 32) fail(`Provide an IPv4 block such as ${example}.`);
  const prefix = +m[2];
  const size = 2 ** (32 - prefix);
  const ip = v4(m[1]);
  return { prefix, size, network: ip - (ip % size) };
}
function v6(text) {
  let s = text.trim().toLowerCase();
  const bad = () => fail(`"${text.trim()}" is not an IPv6 address.`);
  const tail = /^(.*:)(\d+\.\d+\.\d+\.\d+)$/.exec(s);
  if (tail) {
    const n = v4(tail[2]);
    s = tail[1] + Math.floor(n / 65536).toString(16) + ":" + (n % 65536).toString(16);
  }
  const halves = s.split("::");
  if (halves.length > 2) bad();
  const groups = halves.map((h) => (h ? h.split(":") : []));
  const count = groups.flat().length;
  if (groups.flat().some((g) => !/^[0-9a-f]{1,4}$/.test(g)) || (halves.length === 1 ? count !== 8 : count > 7)) bad();
  const full = halves.length === 1 ? groups[0] : [...groups[0], ...Array(8 - count).fill("0"), ...groups[1]];
  return full.reduce((n, g) => (n << 16n) | BigInt(parseInt(g, 16)), 0n);
}
const v6groups = (n) => Array.from({ length: 8 }, (_, i) => Number((n >> BigInt(112 - i * 16)) & 0xffffn).toString(16));
function v6short(n) {
  const g = v6groups(n);
  let best = [0, 1];
  for (let i = 0; i < 8; i++) {
    let j = i;
    while (g[j] === "0") j++;
    if (j - i > best[1]) best = [i, j - i];
  }
  return best[1] > 1 ? `${g.slice(0, best[0]).join(":")}::${g.slice(best[0] + best[1]).join(":")}` : g.join(":");
}

// ---------- Text ----------
function redact(text, o) {
  const counts = {};
  const swap = (s, pattern, label, ok = () => true) =>
    s.replace(pattern, (m) => {
      if (!ok(m)) return m;
      counts[label] = (counts[label] ?? 0) + 1;
      return `[REDACTED_${label}]`;
    });
  const digits = (m) => m.replace(/\D/g, "").length;
  let s = swap(text, /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g, "EMAIL");
  // Cards and IP addresses go before phone numbers, which would otherwise match part of them.
  s = swap(s, /(?<![\d.])(?:\d[ -]?){12,18}\d(?![\d])/g, "CARD");
  s = swap(s, /(?<![\d.])(?:\d{1,3}\.){3}\d{1,3}(?![\d])/g, "IP");
  s = swap(s, /(?<![\w.])(?:\+\d[\d\s().-]{7,17}\d|\(?\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4}|\d{5}[\s-]\d{5})(?!\w)/g, "PHONE", (m) => digits(m) >= 8 && digits(m) <= 15);
  for (const name of [o.names ?? []].flat())
    if (String(name).trim()) s = swap(s, new RegExp(String(name).trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi"), "NAME");
  const found = Object.entries(counts).map(([k, n]) => `${n} ${k.toLowerCase()}`).join(", ") || "nothing matched";
  return out(s, `Redacted: ${found}. Names are only removed when listed in options.names; review before sharing.`);
}

function textStats(text) {
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;
  const segments = (granularity) => [...new Intl.Segmenter(undefined, { granularity }).segment(text)].filter((s) => s.segment.trim()).length;
  return json({
    words,
    characters: Array.from(text).length,
    charactersWithoutSpaces: Array.from(text.replace(/\s/g, "")).length,
    sentences: segments("sentence"),
    paragraphs: text.split(/\r?\n\s*\r?\n/).filter((p) => p.trim()).length,
    lines: text ? text.split(/\r?\n/).length : 0,
    readingTimeMinutes: Number((words / 230).toFixed(1)),
  });
}

const prettyJson = (text, o) => out(JSON.stringify(parseJson(text), null, o.indent ?? 2));
const stats = (text) => textStats(need(text));
const decodeJwt = (text) => {
  const parts = need(text, "a JWT in input_text").trim().replace(/^Bearer\s+/i, "").split(".");
  if (parts.length !== 3) fail("A JWT has three parts separated by dots.");
  const part = (s) => {
    try {
      return JSON.parse(textOf(Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0))));
    } catch {
      return fail("The JWT header or payload is not valid Base64URL JSON.");
    }
  };
  return json({ header: part(parts[0]), payload: part(parts[1]) }, "Decoded only. The signature was not verified.");
};

/** tool id -> (text, options) => { text, summary? } */
export const TEXT_TOOLS = {
  "json-studio": prettyJson,
  "json-formatter": prettyJson,
  "json-viewer": prettyJson,
  "json-validator": (text) => {
    try {
      JSON.parse(need(text));
      return json({ valid: true });
    } catch (e) {
      return json({ valid: false, error: e.message });
    }
  },
  "json-schema": (text) => json({ $schema: "https://json-schema.org/draft/2020-12/schema", ...jsonSchema(infer([parseJson(text)])) }),
  "json-minifier": (text) => out(JSON.stringify(parseJson(text))),
  "json-sort-keys": (text) => json(sortKeys(parseJson(text))),
  "json-flatten": (text) => json(flatten(parseJson(text))),
  "json-unflatten": (text) => json(unflatten(parseJson(text))),
  "json-escape": (text) => out(JSON.stringify(text)),
  "json-unescape": (text) => {
    const s = need(text).trim();
    const v = parseJson(s.startsWith('"') ? s : `"${s}"`);
    return out(typeof v === "string" ? v : fail("Provide a JSON string literal."));
  },
  "json-path": (text, o) => {
    const hits = jsonPath(parseJson(text), o.path ?? o.query ?? fail("Set options.path, such as $.items[*].name."));
    return json(hits, `${hits.length} match(es)`);
  },
  "json-to-typescript": (text, o) => {
    const v = parseJson(text);
    const name = String(o.name ?? "Root");
    if (!/^[A-Za-z_$][\w$]*$/.test(name)) fail("options.name must be a simple name such as Customer.");
    return out(isObject(v) && Object.keys(v).length ? `export interface ${name} ${tsType(infer([v]))}` : `export type ${name} = ${tsType(infer([v]))};`);
  },
  "json-to-schema": (text, o) => {
    const all = schemas(parseJson(text), String(o.name ?? "RecordItem"));
    const target = String(o.target ?? "all").toLowerCase();
    if (target === "all") return json(all);
    return out(Object.hasOwn(all, target) ? all[target] : fail("options.target must be zod, typescript, pydantic, sql or all."));
  },
  "yaml-formatter": (text) => out(yaml.dump(loadYaml(text), { indent: 2 }), "Comments are not kept."),
  "yaml-json": (text, o) => {
    let isJson = true;
    try {
      JSON.parse(text);
    } catch {
      isJson = false;
    }
    const to = String(o.to ?? (isJson ? "yaml" : "json")).toLowerCase();
    if (to !== "json" && to !== "yaml") fail("options.to must be json or yaml.");
    const v = loadYaml(text);
    return to === "json" ? json(v) : out(yaml.dump(v, { indent: 2 }));
  },
  "csv-to-json": (text) => json(toObjects(csv(text))),
  "json-to-csv": (text) => {
    const v = parseJson(text);
    const rows = (Array.isArray(v) ? v : [v]).map((r) => (isObject(r) ? flatten(r, { arrays: false }) : fail("Provide a JSON array of objects.")));
    const names = [...new Set(rows.flatMap(Object.keys))];
    const cell = (x) => (x === null || x === undefined ? "" : typeof x === "object" ? JSON.stringify(x) : String(x));
    return out(writeCsv(names, rows.map((r) => names.map((n) => cell(r[n])))), `${rows.length} rows, ${names.length} columns`);
  },
  "csv-studio": (text, o) => json(o.query ? querySql(typedCsv(text), String(o.query)) : toObjects(csv(text))),
  "csv-analyzer": (text) => json(profileCsv(text)),
  "csv-cleaner": (text) => {
    const { names, rows } = csv(text);
    const kept = dedupe(rows.map((r) => r.map((c) => c.trim())));
    return out(writeCsv(names, kept), `Trimmed cells and removed ${rows.length - kept.length} duplicate row(s)`);
  },
  "csv-duplicates": (text) => {
    const { names, rows } = csv(text);
    const kept = dedupe(rows);
    return out(writeCsv(names, kept), `Removed ${rows.length - kept.length} exact duplicate row(s); ${kept.length} left`);
  },
  "csv-missing": (text) => {
    const { names, rows } = csv(text);
    return json({
      rows: rows.length,
      columns: names.map((name, i) => {
        const dataRows = rows.flatMap((r, n) => (r[i].trim() ? [] : [n + 1]));
        return { name, missing: dataRows.length, dataRows: dataRows.slice(0, 100) };
      }),
    });
  },
  "csv-split-column": (text, o) => {
    const { names, rows } = csv(text);
    const i = columnIndex(names, o.column);
    const separator = String(o.separator ?? " ") || fail("options.separator cannot be empty.");
    const parts = rows.map((r) => r[i].split(separator));
    const width = Math.max(1, ...parts.map((p) => p.length));
    const added = Array.from({ length: width }, (_, n) => `${names[i]} ${n + 1}`);
    return out(writeCsv([...names, ...added], rows.map((r, n) => [...r, ...added.map((_, k) => parts[n][k] ?? "")])), `Added ${width} column(s)`);
  },
  "csv-merge-columns": (text, o) => {
    const { names, rows } = csv(text);
    if (!Array.isArray(o.columns) || o.columns.length < 2) fail(`Set options.columns to two or more of: ${names.join(", ")}.`);
    const idx = o.columns.map((c) => columnIndex(names, c));
    return out(writeCsv([...names, String(o.name ?? "Merged")], rows.map((r) => [...r, idx.map((i) => r[i]).join(String(o.separator ?? " "))])));
  },
  "csv-sort-filter": (text, o) => {
    const { names, rows } = csv(text);
    const i = columnIndex(names, o.column);
    const q = String(o.filter ?? o.query ?? "").toLowerCase();
    const kept = rows
      .filter((r) => r[i].toLowerCase().includes(q))
      .sort((a, b) => {
        const both = isNumber(a[i].trim()) && isNumber(b[i].trim());
        return (both ? Number(a[i]) - Number(b[i]) : a[i].localeCompare(b[i], undefined, { numeric: true })) * (o.descending ? -1 : 1);
      });
    return out(writeCsv(names, kept), `${kept.length} of ${rows.length} rows`);
  },
  "tsv-to-csv": (text) => convertCsv(text, "tab", ","),
  "csv-to-tsv": (text) => convertCsv(text, undefined, "\t"),
  "csv-delimiter-converter": (text, o) => convertCsv(text, o.from, delimiter(o.to ?? fail("Set options.to to comma, semicolon, tab or pipe."))),
  "csv-validator": (text, o) => {
    const t = readCsv(text, o.from);
    return json({ valid: !t.problems.length, dataRows: t.rows.length, columns: t.names, problems: t.problems });
  },
  "csv-formatter": (text) => {
    const t = csv(text);
    return out(writeCsv(t.names, t.rows.map((r) => r.map((c) => c.trim())), t.delimiter));
  },
  "csv-to-sql": (text, o) => (o.query ? json(querySql(typedCsv(text), String(o.query))) : sqlInsert(text, o, "csv")),
  "json-to-sql": (text, o) => sqlInsert(text, o, "json"),
  "sql-insert-generator": (text, o) => sqlInsert(text, o),
  "sql-in-clause": (text) => {
    const s = need(text).trim();
    const list = s.startsWith("[") ? parseJson(s) : s.split(s.includes("\n") ? /\r?\n/ : ",").map((x) => x.trim()).filter(Boolean);
    if (!Array.isArray(list) || !list.length || list.some((x) => x === null || typeof x === "object")) fail("Provide a list of simple values.");
    const numeric = list.every((x) => typeof x === "number" || isNumber(String(x)));
    return out(`IN (${list.map((x) => sqlValue(numeric ? Number(x) : typeof x === "boolean" ? x : String(x), "postgres")).join(", ")})`, `${list.length} values`);
  },
  "hex-encoder": codec("hex"),
  "hex-decoder": codec("hex"),
  "binary-converter": codec("binary"),
  "ascii-converter": codec("decimal"),
  "octal-converter": codec("octal"),
  "unicode-converter": codec("unicode-escape"),
  "code-point-converter": codec("codepoints"),
  "base32-encoder": codec("base32"),
  rot13: codec("rot13"),
  "morse-code": codec("morse"),
  "unicode-inspector": (text) =>
    json(
      Array.from(need(text)).slice(0, 500).map((c) => ({
        character: c,
        codePoint: "U+" + c.codePointAt(0).toString(16).toUpperCase().padStart(4, "0"),
        utf8: Array.from(bytesOf(c), (b) => b.toString(16).padStart(2, "0")).join(" "),
        utf16: Array.from({ length: c.length }, (_, i) => c.charCodeAt(i).toString(16).padStart(4, "0")).join(" "),
        type: /\p{L}/u.test(c) ? "letter" : /\p{M}/u.test(c) ? "mark" : /\p{N}/u.test(c) ? "number" : /\p{P}/u.test(c) ? "punctuation" : /\p{S}/u.test(c) ? "symbol" : /\p{Z}/u.test(c) ? "separator" : "control or other",
      })),
      Array.from(text).length > 500 ? "Showing the first 500 characters." : undefined,
    ),
  "url-encoder": urlCode,
  "url-decoder": urlCode,
  "url-parser": (text) => {
    const u = parseUrl(need(text, "a URL in input_text"));
    return json({ protocol: u.protocol.slice(0, -1), host: u.hostname, port: u.port || null, path: u.pathname, query: params(u.searchParams), fragment: u.hash.slice(1) || null, username: u.username || null });
  },
  "url-cleaner": cleanUrls(TRACKING),
  "utm-cleaner": cleanUrls(/^utm_/i),
  "query-string-parser": (text) => {
    const s = need(text).trim();
    return json(params(/^[a-z][\w+.-]*:\/\//i.test(s) ? parseUrl(s).searchParams : new URLSearchParams(s.replace(/^[^?]*\?/, "").replace(/#.*$/s, ""))));
  },
  "query-string-builder": (text, o) => {
    const s = need(text, 'a JSON object or key=value lines, such as {"q":"tea","page":2}').trim();
    const pairs = s.startsWith("{")
      ? Object.entries(parseJson(s)).flatMap(([k, v]) => [v].flat().map((x) => [k, isObject(x) ? fail(`"${k}" is a nested object.`) : String(x ?? "")]))
      : s.split(/\r?\n/).filter((l) => l.trim()).map((l) => (l.includes("=") ? [l.slice(0, l.indexOf("=")).trim(), l.slice(l.indexOf("=") + 1).trim()] : fail(`"${l}" is not key=value.`)));
    const query = pairs.map((p) => p.map(encodeURIComponent).join("=")).join("&");
    if (!o.url) return out("?" + query);
    const u = parseUrl(String(o.url));
    u.search = u.search ? u.search + "&" + query : query;
    return out(u.href);
  },
  "utm-builder": (text, o) => {
    const u = parseUrl(need(text, "the page URL in input_text"));
    if (!o.source) fail("Set options.source, and usually options.medium and options.campaign.");
    for (const k of ["source", "medium", "campaign", "term", "content"]) if (o[k]) u.searchParams.set("utm_" + k, String(o[k]));
    return out(u.href);
  },
  "subnet-calculator": (text, o) => {
    const { prefix, size, network } = cidr(text || String(o.cidr ?? ""));
    const last = network + size - 1;
    const small = prefix >= 31;
    return json({
      network: `${v4s(network)}/${prefix}`,
      broadcast: small ? null : v4s(last),
      netmask: v4s(2 ** 32 - size),
      firstHost: v4s(small ? network : network + 1),
      lastHost: v4s(small ? last : last - 1),
      usableHosts: small ? size : size - 2,
    });
  },
  "cidr-splitter": (text, o) => {
    const { prefix, network } = cidr(text || String(o.cidr ?? ""));
    const to = o.prefix !== undefined ? Number(o.prefix) : o.count !== undefined ? prefix + Math.ceil(Math.log2(Number(o.count))) : prefix + 1;
    if (!Number.isInteger(to) || to < prefix || to > 32) fail(`options.prefix must be from ${prefix} to 32, or set options.count.`);
    const count = 2 ** (to - prefix);
    if (count > 1024) fail(`That makes ${count} subnets; the limit is 1024.`);
    return json(Array.from({ length: count }, (_, i) => `${v4s(network + i * 2 ** (32 - to))}/${to}`), `${count} subnets`);
  },
  "ip-range-to-cidr": (text) => {
    const ends = text.trim().split(/\s*(?:-|–|,|\bto\b|\s)\s*/i).filter(Boolean);
    if (ends.length !== 2) fail("Provide a range such as 10.0.0.1 - 10.0.0.20.");
    let [a, b] = ends.map(v4);
    if (a > b) fail("The first address must not be higher than the last.");
    const blocks = [];
    while (a <= b) {
      let size = 1;
      while (size < 2 ** 32 && a % (size * 2) === 0 && a + size * 2 - 1 <= b) size *= 2;
      blocks.push(`${v4s(a)}/${32 - Math.log2(size)}`);
      a += size;
    }
    return json(blocks, `${blocks.length} block(s)`);
  },
  "ipv6-calculator": (text) => {
    const [address, prefix] = need(text, "an IPv6 address in input_text").trim().split("/");
    const n = v6(address);
    const full = (x) => v6groups(x).map((g) => g.padStart(4, "0")).join(":");
    const base = { compressed: v6short(n), expanded: full(n) };
    if (prefix === undefined) return json(base);
    if (!/^\d{1,3}$/.test(prefix) || +prefix > 128) fail("The IPv6 prefix must be from 0 to 128.");
    const host = (1n << BigInt(128 - +prefix)) - 1n;
    const first = (n | host) ^ host;
    return json({ ...base, network: `${v6short(first)}/${+prefix}`, first: v6short(first), last: v6short(first | host), addresses: String(host + 1n) });
  },
  "ip-converter": (text) => {
    const s = need(text, "an IPv4 address in input_text").trim();
    const n = /^0x[0-9a-f]{1,8}$/i.test(s) || /^\d+$/.test(s) ? Number(s) : v4(s);
    if (n > 0xffffffff) fail("That number is too large for IPv4.");
    return json({
      ipv4: v4s(n),
      integer: n,
      hex: "0x" + n.toString(16).padStart(8, "0"),
      binary: v4s(n).split(".").map((x) => (+x).toString(2).padStart(8, "0")).join("."),
      ipv6Mapped: "::ffff:" + v4s(n),
    });
  },
  "jwt-decoder": decodeJwt,
  "jwt-inspect": decodeJwt,
  "text-redactor": (text, o) => redact(need(text), o),
  "text-analyzer": stats,
  "word-counter": stats,
  "character-counter": stats,
  "reading-time": stats,
  "sentence-counter": stats,
  "paragraph-counter": stats,
  "line-counter": stats,
  "slug-generator": (text) =>
    out(
      need(text).normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-+|-+$/g, "") ||
        fail("There are no letters or numbers to make a slug from."),
    ),
};

function loadYaml(text) {
  try {
    return yaml.load(need(text, "YAML in input_text or input_file"));
  } catch (e) {
    return fail(`Invalid YAML: ${e.message}`);
  }
}
function convertCsv(text, from, to) {
  const { names, rows } = csv(text, from);
  return out(writeCsv(names, rows, to), `${rows.length} rows`);
}
function urlCode(text, o) {
  need(text);
  if (!wantsDecode(o)) return out(encodeURIComponent(text));
  try {
    return out(decodeURIComponent(text));
  } catch {
    return fail("That is not valid percent-encoded text.");
  }
}
