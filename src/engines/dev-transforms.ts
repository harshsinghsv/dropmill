import * as yaml from "js-yaml";

export function formatSql(sql: string, minify = false): string {
  if (minify) return sql.replace(/\s+/g, " ").trim();
  const kws = ["SELECT", "FROM", "WHERE", "AND", "OR", "ORDER BY", "GROUP BY", "HAVING", "LIMIT", "INSERT INTO", "VALUES", "UPDATE", "SET", "DELETE FROM", "CREATE TABLE", "LEFT JOIN", "INNER JOIN"];
  let out = sql.replace(/\s+/g, " ").trim();
  for (const kw of kws) {
    out = out.replace(new RegExp(`\\b${kw}\\b`, "gi"), `\n${kw}`);
  }
  return out.trim();
}

export function formatHtmlOrXml(src: string, minify = false): string {
  if (minify) return src.replace(/>\s+</g, "><").replace(/\s+/g, " ").trim();
  const tokens = src.replace(/>\s*</g, ">\n<").split("\n");
  let indent = 0;
  return tokens
    .map((line) => {
      const t = line.trim();
      if (/^<\/.+>/.test(t)) indent = Math.max(0, indent - 1);
      const pad = "  ".repeat(indent) + t;
      if (/^<[^!?/][^>]*[^/]>$/.test(t) && !/<\/[^>]+>$/.test(t)) indent++;
      return pad;
    })
    .join("\n");
}

export function formatCss(src: string, minify = false): string {
  if (minify) return src.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\s+/g, " ").replace(/\s*([{}:;,])\s*/g, "$1").trim();
  return src
    .replace(/\s*\{\s*/g, " {\n  ")
    .replace(/;\s*/g, ";\n  ")
    .replace(/\s*\}\s*/g, "\n}\n")
    .replace(/\n  \n\}/g, "\n}")
    .trim();
}

export function yamlToJsonOrYaml(input: string, toJson: boolean): string {
  try {
    const parsed = yaml.load(input);
    return toJson ? JSON.stringify(parsed, null, 2) : yaml.dump(parsed, { indent: 2 });
  } catch (e) {
    return e instanceof Error ? `YAML Error: ${e.message}` : "Invalid YAML";
  }
}

export function calcSubnet(cidr: string) {
  const m = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})\/(\d{1,2})$/.exec(cidr.trim());
  if (!m) return null;
  const octets = [Number(m[1]), Number(m[2]), Number(m[3]), Number(m[4])];
  const prefix = Number(m[5]);
  if (octets.some((o) => o > 255) || prefix < 0 || prefix > 32) return null;
  const ip = ((octets[0] << 24) | (octets[1] << 16) | (octets[2] << 8) | octets[3]) >>> 0;
  const mask = prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0;
  const net = (ip & mask) >>> 0;
  const bcast = (net | (~mask >>> 0)) >>> 0;
  const toIp = (n: number) => [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].join(".");
  const totalHosts = Math.pow(2, 32 - prefix);
  const usable = prefix >= 31 ? totalHosts : Math.max(0, totalHosts - 2);
  return {
    network: toIp(net),
    broadcast: toIp(bcast),
    netmask: toIp(mask),
    firstHost: prefix >= 31 ? toIp(net) : toIp(net + 1),
    lastHost: prefix >= 31 ? toIp(bcast) : toIp(bcast - 1),
    usableHosts: usable,
  };
}

export function buildGitignore(stack: string): string {
  const templates: Record<string, string> = {
    "Node / TypeScript": "node_modules/\ndist/\n.env\n.env.local\n*.log\n.DS_Store\n",
    "Next.js": "node_modules/\n.next/\nout/\n.env*.local\n.vercel\n",
    Python: "__pycache__/\n*.py[cod]\n.venv/\nvenv/\ndist/\n.env\n",
    Rust: "target/\n**/*.rs.bk\nCargo.lock\n",
    Go: "bin/\n*.exe\n*.test\n.env\n",
  };
  return templates[stack] ?? templates["Node / TypeScript"];
}
