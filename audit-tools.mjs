import fs from "node:fs";
import path from "node:path";
const root = "src/tools";
const tools = [];
const errors = [];
for (const cat of fs.readdirSync(root)) {
  const dir = path.join(root, cat);
  if (!fs.existsSync(path.join(dir, "index.ts"))) continue;
  const src = fs.readFileSync(path.join(dir, "index.ts"), "utf8");
  const entries = JSON.parse(src.match(/CATEGORY_TOOLS: ToolMetadata\[\] = (\[[\s\S]*?\]);/)[1]);
  for (const t of entries) {
    const file = path.join(dir, t.id + ".tsx");
    if (
      t.category !== cat ||
      !fs.existsSync(file) ||
      !fs.readFileSync(file, "utf8").includes('TOOL_MAP["' + t.id + '"]')
    )
      errors.push(file);
    if (tools.some((x) => x.id === t.id)) errors.push("duplicate " + t.id);
    tools.push(t);
  }
}
const ids = new Set(tools.map((t) => t.id));
const dir = path.join(root, "_engines");
const code = fs
  .readdirSync(dir)
  .filter((n) => n.endsWith(".tsx"))
  .map((n) => fs.readFileSync(path.join(dir, n), "utf8"))
  .join("\n");
for (const [, id] of Array.from(code.matchAll(/targets=\{\[([\s\S]*?)\]\}/g), (m) => m[1])
  .join(" ")
  .matchAll(/\{ id: "([\w-]+)", label: "/g))
  if (!ids.has(id)) errors.push("missing target " + id);
console.log(ids.size, "entries,", new Set(tools.map((t) => t.impl)).size, "engines");
console.log("Review engines without explicit references:", [
  ...new Set(tools.filter((t) => !code.includes('"' + t.impl + '"')).map((t) => t.impl)),
]);
if (errors.length) {
  console.error([...new Set(errors)]);
  process.exitCode = 1;
}
