// Packs the MCP server as an npm package. The website serves it as /dropmill-mcp.tgz, so
// `npx -y https://dropmill.cv/dropmill-mcp.tgz` starts it without a copy of this repository.
import fs from "node:fs";
import { gzipSync } from "node:zlib";

const here = new URL("./", import.meta.url);
const USES = ["@neslinesli93/qpdf-wasm", "fflate", "js-yaml", "papaparse", "pdf-lib", "qrcode", "sharp"];

export function packageFiles() {
  const root = JSON.parse(fs.readFileSync(new URL("../package.json", here), "utf8"));
  const about = {
    name: "dropmill-mcp",
    version: root.version,
    description: "Dropmill's local file tools for AI assistants",
    homepage: "https://dropmill.cv",
    license: root.license,
    type: "module",
    bin: { "dropmill-mcp": "mcp/server.mjs" },
    engines: { node: ">=20" },
    dependencies: Object.fromEntries(USES.map((name) => [name, root.dependencies[name]])),
  };
  const code = fs.readdirSync(here).filter((f) => f === "catalog.json" || (f.endsWith(".mjs") && f !== "pack.mjs"));
  return [["package.json", Buffer.from(JSON.stringify(about, null, 2))], ...code.map((f) => [`mcp/${f}`, fs.readFileSync(new URL(f, here))])];
}

export function packServer() {
  const parts = packageFiles().flatMap(([name, body]) => {
    const head = Buffer.alloc(512);
    const octal = (n, at, size) => head.write(n.toString(8).padStart(size - 1, "0"), at);
    head.write(`package/${name}`, 0);
    octal(name.endsWith("server.mjs") ? 0o755 : 0o644, 100, 8);
    octal(0, 108, 8);
    octal(0, 116, 8);
    octal(body.length, 124, 12);
    octal(499162500, 136, 12); // the fixed date npm uses, so equal code gives an equal file
    head.write("        0", 148); // blank checksum, then "ordinary file"
    head.write("ustar\x0000", 257, "latin1");
    head.write(head.reduce((a, b) => a + b, 0).toString(8).padStart(6, "0") + "\0 ", 148);
    return [head, body, Buffer.alloc((512 - (body.length % 512)) % 512)];
  });
  return gzipSync(Buffer.concat([...parts, Buffer.alloc(1024)]), { level: 9 });
}
