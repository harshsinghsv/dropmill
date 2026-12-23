import { randomInt } from "../../../../mcp/random-engines.mjs";
import { buildGitignore } from "../../../engines/dev-transforms.ts";
import { fail, num, str, type Form, type Options } from "./types.ts";

// ---------- Requests ----------
interface Req { method: string; url: string; headers: [string, string][]; body: string }
const shell = (s: string) => "'" + s.replaceAll("'", "'\\''") + "'";
const js = (v: unknown) => JSON.stringify(v, null, 2).replace(/\n/g, "\n  ");
const CODE: Record<string, (r: Req) => string> = {
  curl: (r) => [`curl -X ${r.method} ${shell(r.url)}`, ...r.headers.map(([k, v]) => `-H ${shell(`${k}: ${v}`)}`), ...(r.body ? [`--data-raw ${shell(r.body)}`] : [])].join(" \\\n  "),
  fetch: (r) => `const response = await fetch(${JSON.stringify(r.url)}, {\n  method: ${JSON.stringify(r.method)},${r.headers.length ? `\n  headers: ${js(Object.fromEntries(r.headers))},` : ""}${r.body ? `\n  body: ${JSON.stringify(r.body)},` : ""}\n});\nif (!response.ok) throw new Error(\`HTTP \${response.status}\`);\nconst data = await response.text();`,
  axios: (r) => `import axios from "axios";\n\nconst { data } = await axios({\n  method: ${JSON.stringify(r.method.toLowerCase())},\n  url: ${JSON.stringify(r.url)},${r.headers.length ? `\n  headers: ${js(Object.fromEntries(r.headers))},` : ""}${r.body ? `\n  data: ${JSON.stringify(r.body)},` : ""}\n});`,
  python: (r) => `import requests\n\nresponse = requests.request(\n    ${JSON.stringify(r.method)},\n    ${JSON.stringify(r.url)},${r.headers.length ? `\n    headers={${r.headers.map(([k, v]) => `${JSON.stringify(k)}: ${JSON.stringify(v)}`).join(", ")}},` : ""}${r.body ? `\n    data=${JSON.stringify(r.body)}.encode(),` : ""}\n)\nresponse.raise_for_status()\nprint(response.text)`,
  httpie: (r) => [`http ${r.body ? `--raw ${shell(r.body)} ` : ""}${r.method} ${shell(r.url)}`, ...r.headers.map(([k, v]) => shell(`${k}:${v}`))].join(" \\\n  "),
};
function request(o: Options): Req {
  const url = str(o, "url").trim();
  if (!URL.canParse(url)) fail("Enter a full URL, including https://.");
  const headers = str(o, "headers").split(/\r?\n/).filter((l) => l.trim()).map((l): [string, string] => (l.includes(":") ? [l.slice(0, l.indexOf(":")).trim(), l.slice(l.indexOf(":") + 1).trim()] : fail(`"${l}" is not a header. Use Name: value.`)));
  return { method: str(o, "method", "GET"), url, headers, body: str(o, "body") };
}
const requestForm = (target: string): Form => ({
  input: "none",
  fields: [
    { key: "method", label: "Method", type: "select", choices: ["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD"], value: "POST" },
    { key: "url", label: "URL", value: "https://api.example.com/items" },
    { key: "headers", label: "Headers, one per line", type: "textarea", value: "Content-Type: application/json" },
    { key: "body", label: "Body", type: "textarea", value: '{"name":"tea"}' },
  ],
  run: ({ o }) => ({ text: CODE[target](request(o)) }),
});
export function parseCurl(source: string): Req {
  const args: string[] = [];
  let current = "";
  let open = false;
  const src = source.trim().replace(/\\\r?\n/g, " ");
  for (let i = 0; i < src.length; i++) {
    const c = src[i];
    if (c === "'" || c === '"') {
      const ansi = c === "'" && current === "$";
      if (ansi) current = "";
      open = true;
      for (i++; src[i] !== c; i++) {
        if (i >= src.length) fail("A quote in the command is not closed.");
        if (src[i] === "\\" && (ansi || (c === '"' && /["\\$`]/.test(src[i + 1])))) current += ansi ? ({ n: "\n", t: "\t", r: "\r" }[src[++i]] ?? src[i]) : src[++i];
        else current += src[i];
      }
    } else if (/\s/.test(c)) {
      if (current || open) args.push(current);
      [current, open] = ["", false];
    } else current += c === "\\" ? (src[++i] ?? "") : c;
  }
  if (current || open) args.push(current);
  if (args.shift() !== "curl") fail("Paste a command that starts with curl.");
  const r: Req = { method: "", url: "", headers: [], body: "" };
  const data: string[] = [];
  const header = (h: string) => r.headers.push([h.slice(0, h.indexOf(":")).trim(), h.slice(h.indexOf(":") + 1).trim()]);
  for (let i = 0; i < args.length; i++) {
    let a = args[i];
    const short = /^-([XHdubAe])(.+)$/.exec(a);
    if (short) (a = "-" + short[1]), args.splice(i + 1, 0, short[2]);
    const next = () => args[++i] ?? fail(`${a} needs a value.`);
    if (a === "-X" || a === "--request") r.method = next();
    else if (a === "-H" || a === "--header") header(next());
    else if (["-d", "--data", "--data-raw", "--data-binary", "--data-ascii"].includes(a)) data.push(next());
    else if (a === "--json") data.push(next()), header("Content-Type: application/json"), header("Accept: application/json");
    else if (a === "-u" || a === "--user") header("Authorization: Basic " + btoa(next()));
    else if (a === "-b" || a === "--cookie") header("Cookie: " + next());
    else if (a === "-A" || a === "--user-agent") header("User-Agent: " + next());
    else if (a === "-e" || a === "--referer") header("Referer: " + next());
    else if (a === "--url") r.url = next();
    else if (a === "-I" || a === "--head") r.method ||= "HEAD";
    else if (/^(-[sSLkvif]+|--(compressed|location|silent|show-error|insecure|verbose|include|fail))$/.test(a)) continue;
    else if (a.startsWith("-")) fail(`The option ${a} is not supported here.`);
    else r.url = a;
  }
  r.body = data.join("&");
  if (r.body && !r.headers.some(([k]) => k.toLowerCase() === "content-type")) header("Content-Type: application/x-www-form-urlencoded");
  if (!r.url) fail("There is no URL in that command.");
  if (!/^[a-z]+:\/\//i.test(r.url)) r.url = "http://" + r.url;
  r.method ||= r.body ? "POST" : "GET";
  return r;
}

// ---------- Git and versions ----------
const slug = (s: string) => s.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
const SEMVER = /^v?(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-([0-9A-Za-z.-]+))?(?:\+([0-9A-Za-z.-]+))?$/;
const semver = (s: string) => SEMVER.exec(s.trim()) ?? fail(`"${s.trim()}" is not a version such as 1.4.2 or 2.0.0-beta.1.`);
function compareVersions(a: string, b: string) {
  const [x, y] = [semver(a), semver(b)];
  for (let i = 1; i < 4; i++) if (+x[i] !== +y[i]) return Math.sign(+x[i] - +y[i]);
  if (!x[4] || !y[4]) return x[4] ? -1 : y[4] ? 1 : 0;
  const [p, q] = [x[4].split("."), y[4].split(".")];
  for (let i = 0; i < Math.max(p.length, q.length); i++) {
    if (p[i] === undefined || q[i] === undefined) return p[i] === undefined ? -1 : 1;
    if (p[i] === q[i]) continue;
    const [m, n] = [/^\d+$/.test(p[i]), /^\d+$/.test(q[i])];
    return m && n ? Math.sign(+p[i] - +q[i]) : m ? -1 : n ? 1 : p[i] < q[i] ? -1 : 1;
  }
  return 0;
}
const STACKS = ["Node / TypeScript", "Next.js", "Python", "Rust", "Go"];

// ---------- Reference tables ----------
const HEADERS = `Accept|Request|Content types the client can handle
Accept-Encoding|Request|Compression formats the client supports
Accept-Language|Request|Languages the user prefers
Authorization|Request|Credentials, such as a Bearer token
Cache-Control|Both|How and for how long a response may be cached
Content-Disposition|Response|Show inline, or download with a file name
Content-Encoding|Both|Compression applied to the body
Content-Length|Both|Body size in bytes
Content-Security-Policy|Response|Where scripts, styles and other content may load from
Content-Type|Both|Media type of the body
Cookie|Request|Cookies stored for this site
ETag|Response|Version label for a resource, used to check for changes
Expires|Response|Date after which the response is stale
Host|Request|Domain the request is for
If-Modified-Since|Request|Send the body only if it changed after this date
If-None-Match|Request|Send the body only if the ETag is different
Last-Modified|Response|When the resource last changed
Location|Response|Address to go to after a redirect or creation
Origin|Request|Site that started a cross-origin request
Range|Request|Ask for part of a file
Referer|Request|Page the request came from
Retry-After|Response|How long to wait before trying again
Set-Cookie|Response|Store a cookie, with options such as HttpOnly and SameSite
Strict-Transport-Security|Response|Always use HTTPS for this site
User-Agent|Request|Browser or app making the request
Vary|Response|Request headers that change the response, for caches
WWW-Authenticate|Response|How to sign in after a 401
X-Content-Type-Options|Response|nosniff stops the browser guessing file types
X-Frame-Options|Response|Whether other sites may show this page in a frame
Access-Control-Allow-Origin|Response|Which sites may read this response`;
const GIT = `git status|See what changed
git add -p|Choose changes to stage, piece by piece
git commit -m "message"|Commit the staged changes
git switch -c name|Create a branch and move to it
git switch name|Move to a branch
git pull --rebase|Get remote changes and put yours on top
git push -u origin name|Push a new branch and track it
git log --oneline --graph|Compact history with branches
git diff --staged|See what the next commit will contain
git stash|Set uncommitted changes aside
git stash pop|Bring them back
git blame file|See who last changed each line
git cherry-pick commit|Copy one commit onto this branch
git merge name|Merge a branch into this one
git fetch --prune|Update remote branches and drop deleted ones
git restore file|Undo: discard changes to a file (cannot be recovered)
git restore --staged file|Undo: unstage a file and keep its changes
git commit --amend|Undo: fix the last commit before pushing
git reset --soft HEAD~1|Undo: remove the last commit and keep its changes
git revert commit|Undo: a new commit that reverses an old one, safe after pushing
git reflog|Undo: find commits that seem lost`;
const STATUS = `100 Continue|101 Switching Protocols|103 Early Hints|200 OK|201 Created|202 Accepted|203 Non-Authoritative Information|204 No Content|205 Reset Content|206 Partial Content|207 Multi-Status|300 Multiple Choices|301 Moved Permanently|302 Found (temporary)|303 See Other (use GET)|304 Not Modified|307 Temporary Redirect (keeps the method)|308 Permanent Redirect (keeps the method)|400 Bad Request|401 Unauthorized (sign in first)|402 Payment Required|403 Forbidden (signed in, not allowed)|404 Not Found|405 Method Not Allowed|406 Not Acceptable|407 Proxy Authentication Required|408 Request Timeout|409 Conflict|410 Gone (removed for good)|411 Length Required|412 Precondition Failed|413 Content Too Large|414 URI Too Long|415 Unsupported Media Type|416 Range Not Satisfiable|417 Expectation Failed|418 I'm a teapot|421 Misdirected Request|422 Unprocessable Content|423 Locked|424 Failed Dependency|425 Too Early|426 Upgrade Required|428 Precondition Required|429 Too Many Requests|431 Request Header Fields Too Large|451 Unavailable For Legal Reasons|500 Internal Server Error|501 Not Implemented|502 Bad Gateway|503 Service Unavailable|504 Gateway Timeout|505 HTTP Version Not Supported|507 Insufficient Storage|508 Loop Detected|511 Network Authentication Required`;
const CLASSES = ["", "Information", "Success", "Redirect", "Client error", "Server error"];
const MIME = `aac audio/aac|avif image/avif|bmp image/bmp|bin application/octet-stream|css text/css|csv text/csv|doc application/msword|docx application/vnd.openxmlformats-officedocument.wordprocessingml.document|epub application/epub+zip|flac audio/flac|gif image/gif|gz application/gzip|heic image/heic|html text/html|ico image/vnd.microsoft.icon|ics text/calendar|jpg image/jpeg|jpeg image/jpeg|js text/javascript|json application/json|jsonld application/ld+json|m4a audio/mp4|md text/markdown|mjs text/javascript|mov video/quicktime|mp3 audio/mpeg|mp4 video/mp4|mpeg video/mpeg|odt application/vnd.oasis.opendocument.text|ogg audio/ogg|otf font/otf|pdf application/pdf|png image/png|ppt application/vnd.ms-powerpoint|pptx application/vnd.openxmlformats-officedocument.presentationml.presentation|rar application/vnd.rar|rtf application/rtf|svg image/svg+xml|tar application/x-tar|tif image/tiff|ttf font/ttf|txt text/plain|vcf text/vcard|wasm application/wasm|wav audio/wav|weba audio/webm|webm video/webm|webmanifest application/manifest+json|webp image/webp|woff font/woff|woff2 font/woff2|xls application/vnd.ms-excel|xlsx application/vnd.openxmlformats-officedocument.spreadsheetml.sheet|xml application/xml|yaml application/yaml|zip application/zip|7z application/x-7z-compressed`;
const table = (rows: string[][]) => {
  const widths = rows[0].map((_, i) => Math.max(...rows.map((r) => r[i].length)));
  return rows.map((r) => r.map((c, i) => (i < r.length - 1 ? c.padEnd(widths[i]) : c)).join("  ")).join("\n");
};
const reference = (head: string[], source: () => string[][]): Form => ({
  input: "none",
  fields: [{ key: "search", label: "Search" }],
  run: ({ o }) => {
    const rows = source().filter((r) => r.join(" ").toLowerCase().includes(str(o, "search").toLowerCase()));
    return rows.length ? { text: table([head, ...rows]), summary: `${rows.length} entries` } : fail("No matching entries.");
  },
});
const CONTROL = "NUL SOH STX ETX EOT ENQ ACK BEL BS TAB LF VT FF CR SO SI DLE DC1 DC2 DC3 DC4 NAK SYN ETB CAN EM SUB ESC FS GS RS US".split(" ");

// ---------- Mock data ----------
const FIRST = "Aria Liam Maya Noah Zara Kiran Elena Rohan Sora Devon Amara Mateo Ingrid Tariq Yuki Lena".split(" ");
const LAST = "Patel Chen Silva Kowalski Tanaka Alvarez Brooks Nair Kim Jensen Okafor Haddad Novak Moreau".split(" ");
const pick = <T,>(list: T[]) => list[randomInt(list.length)];
export const fakeName = () => `${pick(FIRST)} ${pick(LAST)}`;
const MOCK: Record<string, (i: number) => Record<string, string | number | boolean>> = {
  users: (i) => {
    const name = fakeName();
    return { id: i + 1, name, email: `${name.toLowerCase().replace(" ", ".")}${i + 1}@example.com`, role: pick(["admin", "editor", "viewer"]), active: randomInt(4) > 0 };
  },
  orders: (i) => {
    const quantity = 1 + randomInt(5);
    const price = (500 + randomInt(9500)) / 100;
    return { id: 1000 + i, customer: fakeName(), product: pick(["Notebook", "Lamp", "Mug", "Backpack", "Headphones"]), quantity, price, total: +(quantity * price).toFixed(2), status: pick(["paid", "shipped", "refunded"]) };
  },
  products: (i) => ({ id: i + 1, name: `${pick(["Classic", "Compact", "Deluxe", "Everyday"])} ${pick(["Notebook", "Lamp", "Mug", "Backpack"])}`, price: (500 + randomInt(9500)) / 100, stock: randomInt(200) }),
};
const mock = (format: string): Form => ({
  input: "none",
  again: "Generate again",
  fields: [
    { key: "kind", label: "Records", type: "select", choices: Object.keys(MOCK) },
    { key: "count", label: "How many", type: "number", value: 10, min: 1, max: 5000 },
    { key: "format", label: "Format", type: "select", choices: ["json", "csv"], value: format },
  ],
  run: ({ o }) => {
    const n = num(o, "count", 10);
    if (!Number.isInteger(n) || n < 1 || n > 5000) fail("Choose from 1 to 5,000 records.");
    const rows = Array.from({ length: n }, (_, i) => MOCK[str(o, "kind", "users")](i));
    return { text: str(o, "format") === "csv" ? [Object.keys(rows[0]).join(","), ...rows.map((r) => Object.values(r).join(","))].join("\n") : JSON.stringify(rows, null, 2) };
  },
});

const PATTERNS: [string, string][] = [
  ["[\\w.%+-]+@[\\w-]+(?:\\.[\\w-]+)+", "Email"],
  ["https?:\\/\\/[^\\s\"'<>]+", "URL"],
  ["\\b\\d{4}-(?:0[1-9]|1[0-2])-(?:0[1-9]|[12]\\d|3[01])\\b", "Date (YYYY-MM-DD)"],
  ["\\b(?:(?:25[0-5]|2[0-4]\\d|1?\\d?\\d)\\.){3}(?:25[0-5]|2[0-4]\\d|1?\\d?\\d)\\b", "IPv4 address"],
  ["#(?:[0-9a-fA-F]{6}|[0-9a-fA-F]{3})\\b", "HEX color"],
  ["\\b[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}\\b", "UUID"],
  ["\\b(?:[01]\\d|2[0-3]):[0-5]\\d\\b", "24-hour time"],
];
const regex = (o: Options) => {
  try {
    return new RegExp(str(o, "pattern") || fail("Enter a pattern."), [...new Set(str(o, "flags") + "g")].join(""));
  } catch (e) {
    return fail(e instanceof Error ? e.message : "Invalid pattern");
  }
};
const patternFields = (value: string) => [{ key: "pattern", label: "Pattern", value }, { key: "flags", label: "Flags", value: "g" }];
const WRITTEN = "Contact ada@example.com or visit https://example.com on 2026-12-31 at 18:30.";

export const DEV_FORMS: Record<string, Form> = {
  "curl-generator": requestForm("curl"),
  "fetch-generator": requestForm("fetch"),
  "axios-generator": requestForm("axios"),
  "httpie-generator": requestForm("httpie"),
  "curl-converter": {
    input: "text",
    label: "cURL command",
    sample: `curl -X POST https://api.example.com/items -H 'Content-Type: application/json' -d '{"name":"tea"}'`,
    fields: [{ key: "target", label: "Convert to", type: "select", choices: [["fetch", "JavaScript fetch"], ["axios", "Axios"], ["python", "Python requests"], ["httpie", "HTTPie"]] }],
    run: ({ text, o }) => ({ text: CODE[str(o, "target", "fetch")](parseCurl(text)) }),
  },
  "http-headers-reference": reference(["Header", "Used in", "Meaning"], () => HEADERS.split("\n").map((l) => l.split("|"))),
  "git-commands": reference(["Command", "What it does"], () => GIT.split("\n").map((l) => l.split("|"))),
  "http-status": reference(["Code", "Type", "Meaning"], () => STATUS.split("|").map((l) => [l.slice(0, 3), CLASSES[+l[0]], l.slice(4)])),
  "mime-lookup": reference(["Extension", "MIME type"], () => MIME.split("|").map((l) => l.split(" ")).map(([e, t]) => ["." + e, t])),
  "ascii-table": reference(["Dec", "Hex", "Oct", "Binary", "Character"], () => Array.from({ length: 128 }, (_, i) => [String(i), i.toString(16).toUpperCase().padStart(2, "0"), i.toString(8).padStart(3, "0"), i.toString(2).padStart(7, "0"), i < 32 ? CONTROL[i] : i === 127 ? "DEL" : i === 32 ? "Space" : String.fromCharCode(i)])),
  "gitignore-generator": {
    input: "none",
    fields: [...STACKS.map((s, i) => ({ key: "s" + i, label: s, type: "checkbox" as const, value: i === 0 })), { key: "ide", label: "Editor and system files", type: "checkbox", value: true }],
    run: ({ o }) => {
      const parts = STACKS.filter((_, i) => o["s" + i]).map((s) => `# ${s}\n${buildGitignore(s).trim()}`);
      if (o.ide) parts.push("# Editors and systems\n.idea/\n.vscode/\n*.swp\n.DS_Store\nThumbs.db");
      return parts.length ? { text: parts.join("\n\n") + "\n" } : fail("Choose at least one template.");
    },
  },
  "conventional-commit": {
    input: "none",
    fields: [
      { key: "type", label: "Type", type: "select", choices: ["feat", "fix", "docs", "style", "refactor", "perf", "test", "build", "ci", "chore", "revert"] },
      { key: "scope", label: "Scope (optional)" },
      { key: "subject", label: "Summary", value: "add dark mode" },
      { key: "body", label: "Details (optional)", type: "textarea" },
      { key: "breaking", label: "Breaking change (optional)" },
      { key: "issue", label: "Closes issue (optional)", placeholder: "123" },
    ],
    run: ({ o }) => {
      const subject = str(o, "subject").trim().replace(/\.$/, "") || fail("Enter a summary.");
      const first = `${str(o, "type", "feat")}${o.scope ? `(${str(o, "scope").trim()})` : ""}${o.breaking ? "!" : ""}: ${subject}`;
      const footer = [o.breaking && `BREAKING CHANGE: ${str(o, "breaking")}`, o.issue && `Closes #${str(o, "issue").replace(/^#/, "")}`].filter(Boolean).join("\n");
      return { text: [first, str(o, "body").trim(), footer].filter(Boolean).join("\n\n"), summary: first.length > 72 ? `The first line has ${first.length} characters. Aim for 72 or fewer.` : undefined };
    },
  },
  "git-branch-name": {
    input: "none",
    fields: [{ key: "type", label: "Type", type: "select", choices: ["feature", "fix", "chore", "docs", "hotfix", "release"] }, { key: "ticket", label: "Ticket (optional)", placeholder: "ABC-123" }, { key: "title", label: "Description", value: "Add dark mode to settings" }],
    run: ({ o }) => {
      const title = slug(str(o, "title")).slice(0, 50).replace(/-+$/, "") || fail("Enter a description with letters or numbers.");
      return { text: `${str(o, "type", "feature")}/${[str(o, "ticket").trim().replace(/[^\w-]+/g, "-"), title].filter(Boolean).join("-")}` };
    },
  },
  "semver-calculator": {
    input: "none",
    fields: [{ key: "version", label: "Version", value: "1.4.2" }, { key: "other", label: "Compare with (optional)", value: "1.10.0" }],
    run: ({ o }) => {
      const [, a, b, c, pre] = semver(str(o, "version"));
      const rows: [string, string][] = [["Next major", `${pre && +b === 0 && +c === 0 ? +a : +a + 1}.0.0`], ["Next minor", `${a}.${pre && +c === 0 ? +b : +b + 1}.0`], ["Next patch", `${a}.${b}.${pre ? +c : +c + 1}`]];
      if (o.other) rows.push(["Comparison", `${str(o, "version")} is ${["older than", "equal to", "newer than"][compareVersions(str(o, "version"), str(o, "other")) + 1]} ${str(o, "other")}`]);
      return { rows };
    },
  },
  "semver-parser": {
    input: "none",
    fields: [{ key: "version", label: "Version", value: "2.0.0-beta.1+build.7" }],
    run: ({ o }) => {
      const [, a, b, c, pre, build] = semver(str(o, "version"));
      return { rows: [["Major", a], ["Minor", b], ["Patch", c], ["Pre-release", pre ?? "None"], ["Build", build ?? "None"]] };
    },
  },
  "github-url-parser": {
    input: "none",
    fields: [{ key: "url", label: "GitHub URL", value: "https://github.com/facebook/react/blob/main/README.md" }],
    run: ({ o }) => {
      const m = /^(?:(?:https?:\/\/)?(?:www\.)?github\.com\/|git@github\.com:)([\w.-]+)\/([\w.-]+?)(?:\.git)?(?:\/(tree|blob)\/([^/?#]+)(?:\/([^?#]*))?)?(?:[/?#].*)?$/i.exec(str(o, "url").trim()) ?? fail("Enter a github.com repository URL.");
      const [, owner, repo, kind, branch, file] = m;
      const base = `https://github.com/${owner}/${repo}`;
      const rows: [string, string][] = [["Owner", owner], ["Repository", repo], ["Clone (HTTPS)", base + ".git"], ["Clone (SSH)", `git@github.com:${owner}/${repo}.git`], ["ZIP download", `${base}/archive/refs/heads/${branch ?? "main"}.zip`]];
      if (branch) rows.push(["Branch", branch]);
      if (file) rows.push(["Path", file]);
      if (kind === "blob" && file) rows.push(["Raw file", `https://raw.githubusercontent.com/${owner}/${repo}/${branch}/${file}`]);
      return { rows, summary: branch ? "Branch names that contain a slash cannot be told apart from folders." : "The ZIP link assumes the branch is called main." };
    },
  },
  "mock-data-generator": mock("json"),
  "mock-json": mock("json"),
  "mock-csv": mock("csv"),
  "regex-escape": { input: "text", sample: "Price: $5.00 (approx.)", run: ({ text }) => ({ text: text.replace(/[\\^$.*+?()[\]{}|/]/g, "\\$&") }) },
  "regex-splitter": { input: "text", sample: "red, green;blue | black", fields: patternFields("\\s*[,;|]\\s*"), run: ({ text, o }) => ({ text: text.split(regex(o)).filter((x) => x !== undefined).join("\n") }) },
  "regex-match-extractor": {
    input: "text",
    sample: WRITTEN,
    fields: [...patternFields(PATTERNS[0][0]), { key: "group", label: "Capture group (0 for the whole match)", type: "number", value: 0, min: 0 }],
    run: ({ text, o }) => {
      const hits = [...text.matchAll(regex(o))].map((m) => m[num(o, "group", 0)]).filter((x) => x !== undefined);
      return { text: hits.join("\n"), summary: `${hits.length} match(es)` };
    },
  },
  "regex-library": {
    input: "text",
    sample: WRITTEN,
    fields: [{ key: "pattern", label: "Pattern", type: "select", choices: PATTERNS }],
    run: ({ text, o }) => {
      const hits = text.match(regex(o)) ?? [];
      return { text: hits.join("\n"), summary: `${hits.length} match(es) for /${str(o, "pattern")}/g` };
    },
  },
};
