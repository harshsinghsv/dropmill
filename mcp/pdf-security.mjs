// PDF passwords and permissions, done by qpdf. Shared by the MCP server and the web app. No Node-only code.
const PDF = "application/pdf";
const fail = (message) => {
  throw new Error(message);
};
const secret = (o, key) => {
  const v = o[key] === undefined ? "" : String(o[key]);
  if (/[\0\r\n]/.test(v)) fail(`options.${key} cannot contain line breaks.`);
  return new TextEncoder().encode(v).length > 127 ? fail(`options.${key} is too long. PDF passwords can be up to 127 bytes.`) : v;
};
const need = (o, key) => secret(o, key) || fail(`Set options.${key}.`);
const kb = (n) => `${(n / 1024).toFixed(1)} KB`;

/**
 * @param createModule qpdf's factory function
 * @param options how to find qpdf.wasm in this environment
 */
export function securityTools(load) {
  async function qpdf(file, args) {
    const { createModule, options } = await load();
    const lines = [];
    let line = "";
    const listen = (code) => {
      if (code === 10) lines.push(line), (line = "");
      else if (code !== null) line += String.fromCharCode(code & 255);
    };
    // A fresh instance each time, so no file or password stays in memory. Its output must never reach
    // stdout, which carries the MCP protocol.
    const q = await createModule({ ...options, noInitialRun: true, preRun: [(m) => m.FS.init(null, listen, listen)] });
    q.FS.writeFile("/in.pdf", file.bytes);
    const exitCode = globalThis.process?.exitCode;
    let code;
    try {
      code = q.callMain([...args, "/in.pdf", "/out.pdf"]);
    } finally {
      if (globalThis.process) globalThis.process.exitCode = exitCode;
    }
    if (line) lines.push(line);
    // 0 is success and 3 is success with warnings about a slightly damaged file.
    if (code === 0 || code === 3) return q.FS.readFile("/out.pdf");
    const said = lines.join("\n");
    if (/invalid password/i.test(said)) throw Object.assign(new Error("password"), { wrongPassword: true });
    return fail(`${file.name} could not be read as a PDF.`);
  }
  const one = (files) => (files.length === 1 ? files[0] : fail(files.length ? "Choose one PDF at a time." : "Provide input_file."));
  const isLocked = (bytes) => {
    // The Encrypt entry sits in the trailer, or in the last cross-reference stream's plain dictionary.
    const s = new TextDecoder("latin1").decode(bytes);
    return /\/Encrypt\s*(\d+\s+\d+\s+R|<<)/.test(s);
  };
  async function open(file, password, key) {
    if (!isLocked(file.bytes)) return { bytes: file.bytes, locked: false };
    try {
      return { bytes: await qpdf(file, [`--password=${password}`, "--decrypt"]), locked: true };
    } catch (e) {
      if (!e.wrongPassword) throw e;
      return fail(password ? `That is not the password for ${file.name}.` : `${file.name} needs its password. Set options.${key}.`);
    }
  }
  const seal = (file, bytes, user, owner, rules = []) => qpdf({ name: file.name, bytes }, ["--encrypt", `--user-password=${user}`, `--owner-password=${owner}`, "--bits=256", ...rules, "--"]);
  const result = (bytes, summary) => ({ bytes, mime: PDF, summary: `${summary} ${kb(bytes.length)}.` });

  return {
    "pdf-protect": async ({ files }, o) => {
      const file = one(files);
      const password = need(o, "password");
      if (isLocked(file.bytes)) fail(`${file.name} already has a password or restrictions. Use Change PDF Password.`);
      return result(await seal(file, file.bytes, password, password), "Locked with AES-256. Nobody can open it without the password, and it cannot be recovered, so keep it safe.");
    },
    "pdf-unlock": async ({ files }, o) => {
      const file = one(files);
      const { bytes, locked } = await open(file, secret(o, "password"), "password");
      if (!locked) fail(`${file.name} is not locked.`);
      return result(bytes, "Unlocked. This copy opens without a password and has no restrictions.");
    },
    "pdf-change-password": async ({ files }, o) => {
      const file = one(files);
      const next = need(o, "new_password");
      const { bytes, locked } = await open(file, secret(o, "password"), "password");
      if (!locked) fail(`${file.name} has no password yet. Use Protect PDF.`);
      return result(await seal(file, bytes, next, next), "Password changed. The old one no longer opens this copy.");
    },
    "pdf-restrict": async ({ files }, o) => {
      const file = one(files);
      const owner = need(o, "owner_password");
      const on = (key) => o[key] !== undefined && o[key] !== false && o[key] !== "false";
      const rules = [on("block_print") && "--print=none", on("block_copy") && "--extract=n", on("block_edit") && "--modify=none"].filter(Boolean);
      if (!rules.length) fail("Choose something to block: options.block_print, options.block_copy or options.block_edit.");
      if (isLocked(file.bytes)) fail(`${file.name} already has a password or restrictions. Unlock it first.`);
      const user = secret(o, "open_password");
      if (user && user === owner) fail("Use two different passwords, or whoever opens the file can also lift the restrictions.");
      const blocked = [on("block_print") && "printing", on("block_copy") && "copying", on("block_edit") && "editing"].filter(Boolean).join(", ");
      return result(await seal(file, file.bytes, user, owner, rules), `Blocked: ${blocked}. PDF apps are expected to respect this, but some ignore it. For private content, use Protect PDF or Redact PDF.`);
    },
  };
}
