/**
 * Lightweight client-side SQL query engine for tabular CSV/JSON datasets.
 * Supports: SELECT cols/* [COUNT(*), SUM(col), AVG(col)], FROM data, WHERE col op val, ORDER BY col ASC/DESC, LIMIT n.
 */

export type RowRecord = Record<string, string | number | boolean | null>;

function coerce(val: unknown): string | number {
  if (typeof val === "number") return val;
  const s = String(val ?? "").trim();
  if (s !== "" && !Number.isNaN(Number(s))) return Number(s);
  return s;
}

function evalWhere(row: RowRecord, clause: string): boolean {
  const parts = clause.split(/\s+and\s+/i);
  for (const part of parts) {
    const m = /^\s*([a-zA-Z0-9_."-]+)\s*(=|!=|<>|>=|<=|>|<|like)\s*(.+?)\s*$/i.exec(part);
    if (!m) continue;
    const col = m[1].replace(/^"|"$/g, "");
    const op = m[2].toLowerCase();
    const rawVal = m[3].replace(/^['"]|['"]$/g, "");
    const cell = coerce(row[col]);
    const rhs = coerce(rawVal);

    if (op === "=") {
      if (String(cell).toLowerCase() !== String(rhs).toLowerCase()) return false;
    } else if (op === "!=" || op === "<>") {
      if (String(cell).toLowerCase() === String(rhs).toLowerCase()) return false;
    } else if (op === ">") {
      if (!(Number(cell) > Number(rhs))) return false;
    } else if (op === "<") {
      if (!(Number(cell) < Number(rhs))) return false;
    } else if (op === ">=") {
      if (!(Number(cell) >= Number(rhs))) return false;
    } else if (op === "<=") {
      if (!(Number(cell) <= Number(rhs))) return false;
    } else if (op === "like") {
      const rx = new RegExp("^" + rawVal.replace(/%/g, ".*").replace(/_/g, ".") + "$", "i");
      if (!rx.test(String(cell))) return false;
    }
  }
  return true;
}

export function runLocalSql(
  rows: RowRecord[],
  query: string
): { headers: string[]; rows: RowRecord[]; error?: string } {
  const q = query.trim().replace(/;+$/, "");
  const m = /^select\s+([\s\S]+?)\s+from\s+\w+(?:\s+where\s+([\s\S]+?))?(?:\s+order\s+by\s+([a-zA-Z0-9_."-]+)(?:\s+(asc|desc))?)?(?:\s+limit\s+(\d+))?\s*$/i.exec(
    q
  );
  if (!m) {
    return {
      headers: [],
      rows: [],
      error: "Syntax: SELECT * | col1, col2 | COUNT(*) | SUM(col) FROM data [WHERE ...] [ORDER BY col ASC|DESC] [LIMIT n]",
    };
  }

  const selectRaw = m[1].trim();
  const whereRaw = m[2]?.trim();
  const orderCol = m[3]?.replace(/^"|"$/g, "");
  const orderDir = (m[4] || "asc").toLowerCase();
  const limit = m[5] ? parseInt(m[5], 10) : 200;

  let filtered = whereRaw ? rows.filter((r) => evalWhere(r, whereRaw)) : [...rows];

  if (orderCol) {
    filtered.sort((a, b) => {
      const va = coerce(a[orderCol]);
      const vb = coerce(b[orderCol]);
      if (typeof va === "number" && typeof vb === "number") {
        return orderDir === "desc" ? vb - va : va - vb;
      }
      return orderDir === "desc"
        ? String(vb).localeCompare(String(va))
        : String(va).localeCompare(String(vb));
    });
  }

  // Check aggregate functions
  if (/^(count|sum|avg|min|max)\s*\(/i.test(selectRaw)) {
    const exprs = selectRaw.split(",").map((s) => s.trim());
    const aggRow: RowRecord = {};
    const headers: string[] = [];
    for (const ex of exprs) {
      const am = /^(count|sum|avg|min|max)\s*\(\s*([^)]+)\s*\)(?:\s+as\s+(\w+))?$/i.exec(ex);
      if (!am) continue;
      const fn = am[1].toLowerCase();
      const target = am[2].trim();
      const alias = am[3] || `${fn}(${target})`;
      headers.push(alias);
      if (fn === "count") {
        aggRow[alias] = filtered.length;
      } else {
        const nums = filtered.map((r) => Number(r[target])).filter((n) => Number.isFinite(n));
        if (fn === "sum") aggRow[alias] = Number(nums.reduce((s, x) => s + x, 0).toFixed(4));
        else if (fn === "avg") aggRow[alias] = nums.length ? Number((nums.reduce((s, x) => s + x, 0) / nums.length).toFixed(4)) : 0;
        else if (fn === "min") aggRow[alias] = nums.length ? Math.min(...nums) : 0;
        else if (fn === "max") aggRow[alias] = nums.length ? Math.max(...nums) : 0;
      }
    }
    return { headers, rows: [aggRow] };
  }

  const limited = filtered.slice(0, limit);
  const allCols = rows[0] ? Object.keys(rows[0]) : [];
  const cols =
    selectRaw === "*"
      ? allCols
      : selectRaw.split(",").map((c) => c.trim().replace(/^"|"$/g, ""));

  const projected = limited.map((r) =>
    Object.fromEntries(cols.map((c) => [c, r[c] ?? null]))
  );
  return { headers: cols, rows: projected };
}
