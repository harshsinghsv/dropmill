// Run with: npm run test:mcp
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import zlib from "node:zlib";
import { after, before, test } from "node:test";
import { fileURLToPath } from "node:url";
import { unzipSync } from "fflate";
import jsQR from "jsqr";
import sharp from "sharp";
import { PDFDocument, PDFName, PDFString } from "pdf-lib";
import { executeDropmillTool, executePipeline, HANDLED_IDS, runsHere } from "../mcp/engines.mjs";

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const catalog = JSON.parse(fs.readFileSync(path.join(root, "mcp/catalog.json"), "utf8"));
const tool = (id) => catalog.find((t) => t.id === id) ?? assert.fail(`${id} is not in the catalog`);
const covered = new Set();
const exec = (id, args) => {
  covered.add(id);
  return executeDropmillTool(tool(id), args);
};
const ok = async (id, args) => {
  const r = await exec(id, args);
  assert.equal(r.ok, true, `${id}: ${r.error}`);
  return r;
};
const run = async (id, input_text, options) => (await ok(id, { input_text, options })).output_text;
const runJson = async (...a) => JSON.parse(await run(...a));
const fails = async (id, args, pattern) => {
  const r = await exec(id, args);
  assert.equal(r.ok, false, `${id} should have failed but returned ${JSON.stringify(r).slice(0, 200)}`);
  assert.match(r.error, pattern);
};

let dir, a, b, png;
const at = (name) => path.join(dir, name);
// Each page gets a unique width, so tests can tell exactly which pages survived and in what order.
async function makePdf(name, widths, setup) {
  const doc = await PDFDocument.create();
  for (const w of widths) doc.addPage([w, 400]).drawText(`w${w}`, { x: 20, y: 200 });
  await setup?.(doc);
  fs.writeFileSync(at(name), await doc.save({ useObjectStreams: false }));
  return at(name);
}
const load = (file) => PDFDocument.load(typeof file === "string" ? fs.readFileSync(file) : file, { updateMetadata: false });
const widths = async (file) => (await load(file)).getPages().map((p) => p.getWidth());
const pdfOut = async (id, args) => {
  const r = await ok(id, { ...args, output_file: at(`${id}-out.pdf`) });
  return r.output_file;
};
const pageText = async (file) => {
  const { getDocument } = await import("pdfjs-dist/legacy/build/pdf.mjs");
  const task = getDocument({ data: new Uint8Array(fs.readFileSync(file)), verbosity: 0, useSystemFonts: false });
  const doc = await task.promise;
  const pages = [];
  for (let i = 1; i <= doc.numPages; i++) pages.push((await (await doc.getPage(i)).getTextContent()).items.map((x) => x.str).join(" "));
  await task.destroy();
  return pages;
};

before(async () => {
  dir = fs.mkdtempSync(path.join(os.tmpdir(), "dropmill-test-"));
  a = await makePdf("a.pdf", [301, 302, 303, 304, 305, 306]);
  b = await makePdf("b.pdf", [401, 402, 403, 404]);
  png = at("pixel.png");
  fs.writeFileSync(png, Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==", "base64"));
});
after(() => fs.rmSync(dir, { recursive: true, force: true }));

test("JSON tools", async () => {
  const src = '{"b":{"c":1,"a":[1,{"x":null}]},"a":"hi"}';
  assert.equal(await run("json-minifier", '{ "b": 1 }'), '{"b":1}');
  assert.equal(await run("json-sort-keys", src), JSON.stringify({ a: "hi", b: { a: [1, { x: null }], c: 1 } }, null, 2));
  const flat = await runJson("json-flatten", src);
  assert.deepEqual(flat, { "b.c": 1, "b.a.0": 1, "b.a.1.x": null, a: "hi" });
  assert.deepEqual(await runJson("json-unflatten", JSON.stringify(flat)), JSON.parse(src));
  await fails("json-flatten", { input_text: '{"a.b":1,"a":{"b":2}}' }, /share the path/);
  await fails("json-unflatten", { input_text: '{"a":1,"a.b":2}' }, /conflicts/);
  assert.equal(await run("json-escape", 'say "hi"\n'), '"say \\"hi\\"\\n"');
  assert.equal(await run("json-unescape", '"say \\"hi\\"\\n"'), 'say "hi"\n');
  for (const id of ["json-studio", "json-formatter", "json-viewer"]) assert.equal(await run(id, '{"a":1}'), '{\n  "a": 1\n}');
  assert.equal((await runJson("json-validator", '{"a":}')).valid, false);
  assert.equal((await runJson("json-validator", '{"a":1}')).valid, true);
  await fails("json-formatter", { input_text: "{oops}" }, /Invalid JSON/);
});

test("JSONPath", async () => {
  const doc = JSON.stringify({ store: { book: [{ title: "A", price: 8 }, { title: "B", price: 12 }] } });
  const q = (p) => runJson("json-path", doc, { path: p });
  assert.deepEqual(await q("$.store.book[*].title"), ["A", "B"]);
  assert.deepEqual(await q("$..price"), [8, 12]);
  assert.deepEqual(await q("$.store.book[-1].title"), ["B"]);
  assert.deepEqual(await q("$.store.book[?(@.price < 10)].title"), ["A"]);
  assert.deepEqual(await q("$['store']['book'][0].price"), [8]);
  await fails("json-path", { input_text: doc, options: { path: "$.store.book[0:1]" } }, /Unsupported/);
});

test("schemas look at every record", async () => {
  const rows = '[{"id":1,"tags":["x"],"note":null},{"id":2.5,"tags":[],"extra":true,"class":"y"}]';
  const all = await runJson("json-to-schema", rows, { name: "Item" });
  assert.match(all.zod, /id: z\.number\(\)/);
  assert.match(all.zod, /extra: z\.boolean\(\)\.optional\(\)/);
  assert.match(all.zod, /tags: z\.array\(z\.string\(\)\)/);
  assert.match(all.pydantic, /id: float/);
  assert.match(all.pydantic, /class_: str \| None = Field\(default=None, alias="class"\)/);
  assert.match(all.sql, /id DOUBLE PRECISION NOT NULL/);
  assert.match(all.typescript, /extra\?: boolean;/);
  const { zod } = { zod: await run("json-to-schema", '{"id":1,"active":true}', { target: "zod" }) };
  assert.equal(zod, 'import { z } from "zod";\n\nexport const RecordItemSchema = z.object({\n  id: z.number(),\n  active: z.boolean(),\n});\nexport type RecordItem = z.infer<typeof RecordItemSchema>;');
  assert.equal(await run("json-to-typescript", '{"a":[1,"b"],"c-d":null}'), 'export interface Root {\n  a: (number | string)[];\n  "c-d": null;\n}');
  const schema = await runJson("json-schema", '[{"a":1},{"a":2,"b":"x"}]');
  assert.deepEqual(schema.items, { type: "object", properties: { a: { type: "integer" }, b: { type: "string" } }, required: ["a"] });
});

test("YAML both ways", async () => {
  assert.deepEqual(await runJson("yaml-json", "a: 1\nb:\n  - x"), { a: 1, b: ["x"] });
  assert.equal((await run("yaml-json", '{"a":1}')).trim(), "a: 1");
  assert.equal((await run("yaml-formatter", "a:   1")).trim(), "a: 1");
  await fails("yaml-json", { input_text: "a: [1" }, /Invalid YAML/);
});

const people = 'name,city,age\n"Doe, Jane",Pune,41\nRavi,Delhi,9\n"Doe, Jane",Pune,41\nMei,,100';
test("CSV tools respect quotes", async () => {
  assert.deepEqual((await runJson("csv-to-json", people))[0], { name: "Doe, Jane", city: "Pune", age: "41" });
  assert.equal((await runJson("csv-studio", people)).length, 4);
  assert.equal(await run("json-to-csv", '[{"a":"x,y","b":{"c":-5}},{"a":"q\\"r"}]'), 'a,b.c\n"x,y",-5\n"q""r",');
  assert.equal(await run("csv-to-tsv", 'a,b\n"x,y",-1'), "a\tb\nx,y\t-1");
  assert.equal(await run("tsv-to-csv", "a\tb\nx,y\t2"), 'a,b\n"x,y",2');
  assert.equal(await run("csv-delimiter-converter", "a,b\n1,2", { to: "semicolon" }), "a;b\n1;2");
  await fails("csv-delimiter-converter", { input_text: "a,b\n1,2" }, /options\.to/);
  assert.equal(await run("csv-formatter", "a, b\r\n 1 ,2\r\n"), "a,b\n1,2");
  assert.equal((await run("csv-duplicates", people)).split("\n").length, 4);
  assert.equal(await run("csv-cleaner", "a,b\n 1,2\n1,2 "), "a,b\n1,2");
  assert.deepEqual((await runJson("csv-missing", people)).columns[1], { name: "city", missing: 1, dataRows: [4] });
  const age = (await runJson("csv-analyzer", people)).columns[2];
  assert.deepEqual([age.type, age.min, age.max, age.median, age.mean], ["number", 9, 100, 41, 47.75]);
  assert.equal(await run("csv-split-column", "n,x\na b c,1\nd,2", { column: "n" }), "n,x,n 1,n 2,n 3\na b c,1,a,b,c\nd,2,d,,");
  await fails("csv-split-column", { input_text: people }, /name, city, age/);
  assert.equal(await run("csv-merge-columns", "a,b\n1,2", { columns: ["b", "a"], separator: "/" }), "a,b,Merged\n1,2,2/1");
  assert.deepEqual((await run("csv-sort-filter", people, { column: "age", descending: true })).split("\n").slice(1).map((l) => l.split(",").at(-1)), ["100", "41", "41", "9"]);
  assert.equal((await run("csv-sort-filter", people, { column: "city", filter: "delhi" })).split("\n").length, 2);
  const bad = await runJson("csv-validator", "a,a\n1,2,3");
  assert.equal(bad.valid, false);
  assert.equal(bad.problems.length, 2);
  await fails("csv-to-json", { input_text: "a,b\n1,2,3" }, /CSV problem/);
});

test("SQL output and queries", async () => {
  const sql = await run("csv-to-sql", "zip,name,n\n01234,O'Hara,2\n90210,,3", { table: "people" });
  assert.match(sql, /zip TEXT,\n {2}name TEXT,\n {2}n BIGINT/);
  assert.match(sql, /\('01234', 'O''Hara', 2\),\n {2}\('90210', NULL, 3\);$/);
  assert.equal(await run("json-to-sql", '[{"id":1,"ok":true,"order":"x"}]', { table: "t" }), "INSERT INTO t (id, ok, \"order\") VALUES\n  (1, TRUE, 'x');");
  assert.equal(await run("sql-insert-generator", '[{"p":"a\\\\b","ok":false}]', { dialect: "mysql", table: "t" }), "INSERT INTO `t` (`p`, `ok`) VALUES\n  ('a\\\\b', FALSE);");
  assert.equal(await run("sql-in-clause", "1, 2,3"), "IN (1, 2, 3)");
  assert.equal(await run("sql-in-clause", "it's\nok"), "IN ('it''s', 'ok')");
  const q = (query) => runJson("csv-studio", people, { query });
  assert.deepEqual(await q("SELECT name FROM data WHERE age > 10 AND city = 'Pune' LIMIT 1"), [{ name: "Doe, Jane" }]);
  assert.deepEqual(await q("SELECT COUNT(*) AS n, AVG(age) AS mean FROM data"), [{ n: 4, mean: 47.75 }]);
  assert.deepEqual((await q("SELECT age FROM data ORDER BY age DESC")).map((r) => r.age), [100, 41, 41, 9]);
  for (const [query, why] of [["SELECT * FROM data WHERE age > 10 OR city = 'Pune'", /AND/], ["SELECT nope FROM data", /Unknown column/], ["SELECT city, COUNT(*) FROM data GROUP BY city", /Supported SQL/]])
    await fails("csv-studio", { input_text: people, options: { query } }, why);
});

test("encodings round-trip", async () => {
  const s = "Hé 😀";
  for (const id of ["binary-converter", "ascii-converter", "octal-converter", "unicode-converter", "code-point-converter", "base32-encoder", "base64", "url-encoder", "hex-encoder"])
    assert.equal(await run(id, await run(id, s), { dir: "decode" }), s, id);
  assert.equal(await run("hex-encoder", "Hi"), "48 69");
  assert.equal(await run("hex-decoder", "4869"), "Hi");
  assert.equal(await run("binary-converter", "Hi"), "01001000 01101001");
  assert.equal(await run("ascii-converter", "Hi"), "72 105");
  assert.equal(await run("octal-converter", "Hi"), "110 151");
  assert.equal(await run("unicode-converter", "é"), "\\u00e9");
  assert.equal(await run("code-point-converter", "A"), "U+0041");
  assert.equal(await run("base32-encoder", "foobar"), "MZXW6YTBOI======");
  assert.equal(await run("rot13", "Hello, Zz"), "Uryyb, Mm");
  assert.equal(await run("morse-code", "SOS me."), "... --- ... / -- . .-.-.-");
  assert.equal(await run("morse-code", "... --- ... / -- . .-.-.-", { dir: "decode" }), "SOS ME.");
  assert.equal(await run("base64-decode", "SGk="), "Hi");
  assert.equal(await run("url-encoder", "a b&c"), "a%20b%26c");
  assert.equal(await run("url-decoder", "a%20b%26c"), "a b&c");
  assert.equal((await runJson("unicode-inspector", "é"))[0].utf8, "c3 a9");
  await fails("url-decoder", { input_text: "%E0%A4" }, /not valid/);
  await fails("hex-decoder", { input_text: "zz" }, /not a valid byte/);
  await fails("base64-decode", { input_text: "/////w==" }, /output_file/);
});

test("URL tools", async () => {
  const url = "https://ex.com/p?utm_source=x&q=a%20b&fbclid=1&tag=1&tag=2#top";
  assert.equal(await run("url-cleaner", url), "https://ex.com/p?q=a%20b&tag=1&tag=2#top");
  assert.equal(await run("utm-cleaner", url), "https://ex.com/p?q=a%20b&fbclid=1&tag=1&tag=2#top");
  const parsed = await runJson("url-parser", url);
  assert.deepEqual([parsed.host, parsed.path, parsed.query.q, parsed.fragment], ["ex.com", "/p", "a b", "top"]);
  assert.deepEqual(await runJson("query-string-parser", "?a=1&a=2&b=x+y"), { a: ["1", "2"], b: "x y" });
  assert.equal(await run("query-string-builder", '{"q":"a b","t":[1,2]}'), "?q=a%20b&t=1&t=2");
  assert.equal(await run("utm-builder", "https://ex.com/", { source: "news", campaign: "launch" }), "https://ex.com/?utm_source=news&utm_campaign=launch");
  await fails("url-parser", { input_text: "ex.com" }, /https/);
});

test("network tools", async () => {
  const net = await runJson("subnet-calculator", "192.168.10.42/26");
  assert.deepEqual([net.network, net.broadcast, net.netmask, net.usableHosts], ["192.168.10.0/26", "192.168.10.63", "255.255.255.192", 62]);
  assert.equal((await runJson("subnet-calculator", "1.2.3.4/0")).netmask, "0.0.0.0");
  assert.deepEqual(await runJson("cidr-splitter", "10.0.0.0/24", { count: 4 }), ["10.0.0.0/26", "10.0.0.64/26", "10.0.0.128/26", "10.0.0.192/26"]);
  assert.deepEqual(await runJson("ip-range-to-cidr", "10.0.0.1 - 10.0.0.6"), ["10.0.0.1/32", "10.0.0.2/31", "10.0.0.4/31", "10.0.0.6/32"]);
  assert.deepEqual(await runJson("ip-range-to-cidr", "0.0.0.0-255.255.255.255"), ["0.0.0.0/0"]);
  const six = await runJson("ipv6-calculator", "2001:0db8:0:0:1:0:0:1/64");
  assert.deepEqual([six.compressed, six.network, six.last], ["2001:db8::1:0:0:1", "2001:db8::/64", "2001:db8::ffff:ffff:ffff:ffff"]);
  assert.equal((await runJson("ip-converter", "192.168.1.1")).integer, 3232235777);
  assert.equal((await runJson("ip-converter", "3232235777")).ipv4, "192.168.1.1");
  await fails("subnet-calculator", { input_text: "" }, /IPv4 block/);
});

test("text tools", async () => {
  const red = await run("text-redactor", "ada@x.io, 4111 1111 1111 1111, +91 98765 43210, (415) 555-0132, 10.0.0.1, Ada, 2026-12-23", { names: ["Ada"] });
  assert.equal(red, "[REDACTED_EMAIL], [REDACTED_CARD], [REDACTED_PHONE], [REDACTED_PHONE], [REDACTED_IP], [REDACTED_NAME], 2026-12-23");
  for (const id of ["text-analyzer", "word-counter", "character-counter", "reading-time", "sentence-counter", "paragraph-counter", "line-counter"]) {
    const s = await runJson(id, "Hi there. Bye 😀!\n\nNew one.");
    assert.deepEqual([s.words, s.sentences, s.paragraphs, s.lines, s.characters], [6, 3, 2, 3, 26], id);
  }
  assert.equal(await run("slug-generator", " Crème Brûlée & Co. "), "creme-brulee-co");
  const jwt = [{ alg: "HS256" }, { name: "Zoë" }].map((x) => Buffer.from(JSON.stringify(x)).toString("base64url")).join(".") + ".sig";
  for (const id of ["jwt-decoder", "jwt-inspect"]) assert.equal((await runJson(id, jwt)).payload.name, "Zoë");
});

test("random values", async () => {
  const uuids = (await run("uuid-generator", undefined, { count: 3 })).split("\n");
  assert.equal(uuids.length, 3);
  assert.match(uuids[0], /^[0-9a-f]{8}-[0-9a-f]{4}-4/);
  const v7 = (await run("uuid-generator", undefined, { version: 7, count: 1 })).replaceAll("-", "");
  assert.equal(v7[12], "7");
  assert.ok(Math.abs(parseInt(v7.slice(0, 12), 16) - Date.now()) < 5000);
  assert.match(await run("nanoid-generator", undefined, { count: 1 }), /^[\w-]{21}$/);
  const pw = await run("password-generator", undefined, { length: 12 });
  assert.ok(pw.length === 12 && /[a-z]/.test(pw) && /[A-Z]/.test(pw) && /\d/.test(pw) && /[^\w]|_/.test(pw));
  assert.match(await run("passphrase-generator", undefined, { words: 5 }), /^([a-z]+-){4}[a-z]+$/);
  assert.match(await run("random-string", undefined, { alphabet: "ab", length: 40 }), /^[ab]{40}$/);
  assert.match(await run("pin-generator", undefined, { length: 4 }), /^\d{4}$/);
  assert.match(await run("random-hex"), /^[0-9a-f]{64}$/);
  assert.match(await run("secret-generator", undefined, { encoding: "base64url" }), /^[\w-]{43}$/);
  assert.equal(Buffer.from(await run("random-base64"), "base64").length, 32);
});

test("PDF page tools keep the right pages in the right order", async () => {
  assert.deepEqual(await widths(await pdfOut("pdf-merge", { input_files: [a, b] })), [301, 302, 303, 304, 305, 306, 401, 402, 403, 404]);
  await fails("pdf-merge", { input_file: a }, /at least 2/);
  assert.deepEqual(await widths(await pdfOut("pdf-interleave", { input_files: [a, b], options: { reverse_back: true } })), [301, 404, 302, 403, 303, 402, 304, 401, 305, 306]);
  assert.deepEqual(await widths(await pdfOut("pdf-split", { input_file: a, options: { pages: "2-5" } })), [302, 303, 304, 305]);
  assert.deepEqual(await widths(await pdfOut("pdf-extract", { input_file: a, options: { pages: "6,1,4-" } })), [306, 301, 304, 305, 306]);
  await fails("pdf-extract", { input_file: a }, /6 pages/);
  await fails("pdf-extract", { input_file: a, options: { pages: "5-9" } }, /not a valid page/);
  const zip = unzipSync(fs.readFileSync((await ok("pdf-split", { input_file: a, options: { every: 4 }, output_file: at("parts.zip") })).output_file));
  assert.deepEqual(await Promise.all(Object.values(zip).map(widths)), [[301, 302, 303, 304], [305, 306]]);
  assert.deepEqual(await widths(await pdfOut("pdf-extract-odd-even", { input_file: a, options: { which: "even" } })), [302, 304, 306]);
  for (const id of ["pdf-delete-pages", "pdf-delete-blank"]) assert.deepEqual(await widths(await pdfOut(id, { input_file: a, options: { pages: "2-4,6" } })), [301, 305]);
  assert.deepEqual(await widths(await pdfOut("pdf-reverse", { input_file: b })), [404, 403, 402, 401]);
  assert.deepEqual(await widths(await pdfOut("pdf-duplicate", { input_file: b, options: { pages: "2" } })), [401, 402, 402, 403, 404]);
  assert.deepEqual(await widths(await pdfOut("pdf-reorder", { input_file: b, options: { pages: "4,1-3" } })), [404, 401, 402, 403]);
  await fails("pdf-reorder", { input_file: b, options: { pages: "1,2" } }, /all 4 pages/);
  const rotated = await load(await pdfOut("pdf-rotate", { input_file: b, options: { angle: -90, pages: "1" } }));
  assert.deepEqual(rotated.getPages().map((p) => p.getRotation().angle), [270, 0, 0, 0]);
});

test("PDF stamps print the text they promise", async () => {
  const stamped = async (id, options) => pageText(await pdfOut(id, { input_file: b, options }));
  assert.match((await stamped("pdf-page-numbers"))[2], /Page 3 \/ 4/);
  assert.match((await stamped("pdf-bates", { prefix: "ACME-", start: 9 }))[1], /ACME-000010/);
  const hf = await stamped("pdf-header-footer", { header: "{file}", footer: "{n} of {total}" });
  assert.match(hf[3], /b\.pdf.*4 of 4/);
  assert.match((await stamped("pdf-add-date", { date: "1 Jan 2027" }))[0], /1 Jan 2027/);
  assert.match((await stamped("pdf-watermark", { text: "DRAFT" }))[0], /DRAFT/);
  await fails("pdf-watermark", { input_file: b, options: { text: "गोपनीय" } }, /cannot print/);
});

test("PDF details and metadata", async () => {
  const file = await makePdf("meta.pdf", [595, 500], async (doc) => {
    doc.setAuthor("SecretAuthor");
    const ref = doc.context.register(doc.context.stream("<x>SecretXmp</x>", { Type: "Metadata", Subtype: "XML" }));
    doc.catalog.set(PDFName.of("Metadata"), ref);
    doc.getPage(0).drawImage(await doc.embedPng(fs.readFileSync(png)));
    await doc.attach(Buffer.from("note"), "note.txt");
    doc.getPage(1).node.set(PDFName.of("Annots"), doc.context.obj([{ Type: "Annot", Subtype: "Text", Rect: [0, 0, 9, 9], Contents: PDFString.of("x") }]));
  });
  const info = async (id) => JSON.parse((await ok(id, { input_file: file })).output_text);
  assert.equal((await info("pdf-inspector")).author, "SecretAuthor");
  assert.equal((await info("pdf-page-counter")).pageCount, 2);
  assert.equal((await info("pdf-page-dimensions"))[0].width, 595);
  assert.match((await info("pdf-version")).version, /^1\.\d$/);
  assert.deepEqual((await info("pdf-fonts"))[0], { name: "Helvetica", type: "Type1", embedded: false });
  assert.equal((await info("pdf-attachments"))[0].name, "note.txt");
  const colors = await info("pdf-color-space");
  assert.equal(colors.images[0].colorSpace, "DeviceRGB");
  assert.deepEqual(colors.annotations, { Text: 1 });
  assert.equal((await info("pdf-structure")).pageCount, 2);
  assert.equal((await info("pdf-size-analyzer")).totalBytes, fs.statSync(file).size);
  const clean = await load(await pdfOut("pdf-remove-metadata", { input_file: file }));
  assert.equal(clean.getAuthor(), undefined);
  const raw = Buffer.from(await clean.save({ useObjectStreams: false })).toString("latin1");
  assert.ok(!/SecretAuthor|SecretXmp|\/Metadata/.test(raw), "metadata must be gone from the file, not only unlinked");
  assert.equal((await load(await pdfOut("pdf-inspector", { input_file: file, options: { title: "New" } }))).getTitle(), "New");
});

test("text and images to PDF", async () => {
  const lines = Array.from({ length: 100 }, (_, i) => `line ${i}`).join("\n");
  const pages = await pageText(await pdfOut("text-to-pdf", { input_text: lines + "\n" + "word ".repeat(60) }));
  assert.ok(pages.length > 1);
  assert.match(pages.join(" "), /line 0 .*line 99/);
  assert.equal(pages.join(" ").match(/word/g).length, 60);
  const md = (await pageText(await pdfOut("markdown-to-pdf", { input_text: "# Title\n\n- **bold** item\n\n```\na*b*c\n```" }))).join(" ");
  assert.match(md, /Title/);
  assert.match(md, /• bold item/);
  assert.match(md, /a\*b\*c/);
  assert.ok(!/#|\*\*|```/.test(md));
  await fails("text-to-pdf", { input_text: "नमस्ते" }, /cannot print/);
  assert.deepEqual(await widths(await pdfOut("images-to-pdf", { input_files: [png, png] })), [1, 1]);
  await fails("images-to-pdf", { input_file: a }, /not a PNG or JPEG/);
});

test("files, ZIPs and hashes", async () => {
  fs.mkdirSync(at("sub"));
  for (const [f, v] of [["x.txt", "one"], ["sub/x.txt", "two"], ["copy.txt", "one"]]) fs.writeFileSync(at(f), v);
  const files = [at("x.txt"), at("sub/x.txt"), at("copy.txt")];
  await ok("zip-create", { input_files: files, output_file: at("z.zip") });
  assert.deepEqual(Object.entries(unzipSync(fs.readFileSync(at("z.zip")))).map(([n, v]) => [n, Buffer.from(v).toString()]), [["x.txt", "one"], ["x (2).txt", "two"], ["copy.txt", "one"]]);
  for (const id of ["zip-browser", "zip-tool"]) assert.equal(JSON.parse((await ok(id, { input_file: at("z.zip") })).output_text).length, 3);
  await ok("zip-tool", { input_file: at("z.zip"), options: { entry: "x (2).txt" }, output_file: at("got.txt") });
  assert.equal(fs.readFileSync(at("got.txt"), "utf8"), "two");
  await fails("zip-browser", { input_file: a }, /not a readable ZIP/);
  assert.deepEqual(JSON.parse((await ok("duplicate-files", { input_files: files })).output_text).duplicateGroups[0].files, [files[0], files[2]]);
  const sha = createHash("sha256").update("one").digest("hex");
  assert.equal((await runJson("hash-generator", "one")).sha256, sha);
  assert.equal(JSON.parse((await ok("file-hash", { input_file: files[0] })).output_text)[0].sha256, sha);
  fs.copyFileSync(png, at("lies.pdf"));
  assert.equal(JSON.parse((await ok("file-type-detector", { input_file: at("lies.pdf") })).output_text)[0].mime, "image/png");
  assert.equal(JSON.parse((await ok("file-inspector", { input_file: files[0] })).output_text)[0].firstBytes, "6f 6e 65");
  const uri = (await ok("image-to-base64", { input_file: png })).output_text;
  await ok("base64-decode", { input_text: uri, output_file: at("back.png") });
  assert.deepEqual(fs.readFileSync(at("back.png")), fs.readFileSync(png));
  await fails("file-hash", { input_file: at("missing") }, /not found/);
});

test("QR codes scan back to their content", async () => {
  const { default: QRCode } = await import("qrcode");
  const scan = async (id, args) => {
    const svg = (await ok(id, args)).output_text;
    const size = +/viewBox="0 0 (\d+)/.exec(svg)[1];
    const px = new Uint8ClampedArray((size * 4) ** 2 * 4).fill(255);
    // Paint the dark modules from the SVG path, then read them with an independent decoder.
    let [x, y] = [0, 0];
    for (const [, cmd, n, n2] of svg.match(/stroke="#000000" d="([^"]+)"/)[1].matchAll(/([MmHh])(-?[\d.]+)(?:[ ,]?(-?[\d.]+))?/g)) {
      if (cmd === "M") [x, y] = [+n, Math.floor(+n2)];
      else if (cmd === "m") [x, y] = [x + +n, y + +(n2 ?? 0)];
      else {
        for (let i = 0; i < +n * 4; i++) for (let j = 0; j < 4; j++) px.fill(0, ((y * 4 + j) * size * 4 + x * 4 + i) * 4, ((y * 4 + j) * size * 4 + x * 4 + i) * 4 + 3);
        x += +n;
      }
    }
    return jsQR(px, size * 4, size * 4)?.data;
  };
  assert.ok(QRCode);
  assert.equal(await scan("qr-generator", { input_text: "https://ex.com/?a=1" }), "https://ex.com/?a=1");
  assert.equal(await scan("wifi-qr", { options: { ssid: "Caf;e", password: "p:w" } }), "WIFI:T:WPA;S:Caf\\;e;P:p\\:w;;");
  assert.match(await scan("vcard-qr", { options: { name: "Ada Lovelace", phone: "+44 1" } }), /N:Lovelace;Ada;;;\r\nFN:Ada Lovelace\r\nTEL:\+44 1/);
  await fails("wifi-qr", {}, /options\.ssid/);
  await ok("qr-generator", { input_text: "x", output_file: at("q.png") });
  assert.equal(fs.readFileSync(at("q.png")).subarray(1, 4).toString(), "PNG");
});

test("image tools", async () => {
  // Left half red, right half blue, with soft noise so compression has something to do.
  const [W, H] = [600, 400];
  const px = Buffer.alloc(W * H * 3);
  for (let i = 0; i < W * H; i++) px.set(i % W < W / 2 ? [200 + ((i * 7919) % 50), 20, 20] : [20, 20, 200 + ((i * 7919) % 50)], i * 3);
  const raw = () => sharp(px, { raw: { width: W, height: H, channels: 3 } });
  const src = Object.fromEntries(["png", "jpg", "webp", "avif", "gif"].map((e) => [e, at(`pic.${e}`)]));
  await Promise.all(Object.values(src).map((f) => raw().toFormat(path.extname(f).slice(1) === "jpg" ? "jpeg" : path.extname(f).slice(1), { quality: 98 }).toFile(f)));
  const img = async (id, options, file = src.jpg, ext = "jpg") => {
    const r = await ok(id, { input_file: file, options, output_file: at(`${id}-o.${ext}`) });
    const bytes = fs.readFileSync(r.output_file);
    const m = await sharp(bytes).metadata();
    const pixel = async (x, y) => [...(await sharp(bytes).ensureAlpha().extract({ left: x, top: y, width: 1, height: 1 }).raw().toBuffer())];
    return { ...r, size: [m.width, m.height], format: m.format, density: m.density, pixel, length: bytes.length };
  };
  const red = ([r, , b]) => r > 150 && b < 100;
  const blue = ([r, , b]) => b > 150 && r < 100;

  for (const id of ["image-compress", "batch-compress"]) assert.ok((await img(id, { quality: 50 })).length < fs.statSync(src.jpg).size);
  const capped = await img("image-compress", { target_kb: 12 });
  assert.ok(capped.length <= 12 * 1024 && capped.length > 1000);
  await fails("image-compress", { input_file: src.jpg, options: { target_kb: 1 } }, /cannot reach 1 KB/);
  assert.deepEqual((await img("image-optimizer", { max_side: 300 }, src.png, "webp")).size, [300, 200]);
  assert.deepEqual((await img("image-resize", { width: 300 })).size, [300, 200]);
  assert.deepEqual((await img("batch-resize", { percent: 50 })).size, [300, 200]);
  await fails("image-resize", { input_file: src.jpg }, /options\.width/);
  await fails("image-resize", { input_file: a }, /not a picture/);
  assert.equal((await img("image-convert", { format: "avif" }, src.jpg, "avif")).format, "heif");
  await fails("image-convert", { input_file: src.jpg, options: { format: "png" }, output_file: at("x.jpg") }, /must end in \.png/);
  assert.equal((await img("batch-convert", {}, src.jpg, "webp")).format, "webp");
  for (const id of ["jpg-to-png", "webp-to-png", "avif-to-png", "gif-to-png", "png-to-jpg", "webp-to-jpg", "avif-to-jpg", "jpg-to-webp", "png-to-webp"]) {
    const [from, to] = id.split("-to-");
    const r = await img(id, {}, src[from], to);
    assert.deepEqual([r.format, ...r.size], [to === "jpg" ? "jpeg" : to, W, H], id);
    assert.ok(red(await r.pixel(50, 200)) && blue(await r.pixel(550, 200)), id);
  }
  const cut = await img("image-crop", { x: 350, y: 10, width: 100, height: 80 });
  assert.deepEqual(cut.size, [100, 80]);
  assert.ok(blue(await cut.pixel(50, 40)));
  await fails("image-crop", { input_file: src.jpg, options: { x: 590, width: 50, height: 50 } }, /past the edge/);
  assert.deepEqual((await img("batch-crop", { ratio: "1:1" })).size, [400, 400]);
  const turned = await img("image-rotate", { angle: 90 });
  assert.deepEqual(turned.size, [400, 600]);
  assert.ok(red(await turned.pixel(200, 50)));
  assert.deepEqual((await img("batch-rotate", { angle: 180 })).size, [600, 400]);
  assert.ok(blue(await (await img("image-flip", {})).pixel(50, 200)));
  assert.deepEqual(JSON.parse((await ok("image-dimensions", { input_file: src.png })).output_text)[0].width, W);
  const grey = await (await img("grayscale-image", {})).pixel(50, 200);
  assert.ok(Math.abs(grey[0] - grey[2]) < 4);
  assert.ok((await (await img("invert-image", {}, src.png, "png")).pixel(50, 200))[1] > 200);
  const old = await (await img("sepia-filter", {}, src.png, "png")).pixel(50, 200);
  assert.ok(old[0] > old[1] && old[1] > old[2]);
  assert.ok([0, 255].includes((await (await img("threshold-image", {}, src.png, "png")).pixel(50, 200))[0]));
  const mixed = await (await img("blur-image", { radius: 20 }, src.png, "png")).pixel(300, 200);
  assert.ok(mixed[0] > 60 && mixed[2] > 60, "blur mixes the two halves");
  assert.notEqual((await img("sharpen-image", {}, src.png, "png")).length, fs.statSync(src.png).size);
  assert.ok(!red(await (await img("hue-shift", { degrees: 120 }, src.png, "png")).pixel(50, 200)));
  const framed = await img("image-border", { size: 10, color: "#00ff00" }, src.png, "png");
  assert.deepEqual([framed.size, await framed.pixel(2, 2)], [[620, 420], [0, 255, 0, 255]]);
  const round = await img("rounded-corners", { radius: 60 }, src.jpg, "png");
  assert.deepEqual([(await round.pixel(0, 0))[3], (await round.pixel(300, 200))[3]], [0, 255]);
  await fails("rounded-corners", { input_file: src.jpg, output_file: at("r.jpg") }, /transparency/);
  const circle = await img("circle-crop", {}, src.jpg, "png");
  assert.deepEqual([circle.size, (await circle.pixel(2, 2))[3]], [[400, 400], 0]);
  for (const [id, size] of [["screenshot-stitch-vertical", [600, 810]], ["screenshot-stitch-horizontal", [1210, 400]]]) {
    const r = await ok(id, { input_files: [src.png, src.jpg], options: { gap: 10 }, output_file: at(`${id}.png`) });
    const m = await sharp(r.output_file).metadata();
    assert.deepEqual([m.width, m.height], size);
  }
  const photo = await img("passport-photo", { standard: "us" });
  assert.deepEqual([photo.size, photo.density], [[600, 600], 300]);
  assert.deepEqual((await img("passport-photo", { standard: "schengen", sheet: true })).size, [1800, 1200]);
  assert.match((await img("passport-photo", { standard: "us", sheet: true })).summary, /^6 copies/);
  await fails("passport-photo", { input_file: src.jpg }, /options\.standard/);
  const sizes = { "instagram-post": [1080, 1080], "instagram-story": [1080, 1920], "x-post": [1600, 900], "x-header": [1500, 500], "linkedin-post": [1200, 627], "linkedin-banner": [1584, 396], "youtube-thumbnail": [1280, 720], "youtube-banner": [2560, 1440] };
  for (const [id, size] of Object.entries(sizes)) assert.deepEqual((await img(`${id}-image`, {})).size, size);
  assert.deepEqual((await img("og-image-maker", {})).size, [1200, 630]);
  assert.deepEqual((await img("social-image-resizer", { size: "x-post" })).size, [1600, 900]);
  // Several pictures become one ZIP, even when two share a name.
  const zip = await ok("batch-resize", { input_files: [src.jpg, src.jpg, src.png], options: { width: 60 }, output_file: at("many.zip") });
  assert.deepEqual(Object.keys(unzipSync(new Uint8Array(fs.readFileSync(zip.output_file)))), ["pic.jpg", "pic (2).jpg", "pic.png"]);
  await fails("batch-resize", { input_files: [src.jpg, src.png], options: { width: 60 }, output_file: at("many.jpg") }, /ZIP/);
  // A sideways phone photo comes out upright.
  await raw().withMetadata({ orientation: 6 }).jpeg().toFile(at("phone.jpg"));
  assert.deepEqual((await img("image-resize", { percent: 100 }, at("phone.jpg"))).size, [400, 600]);
  // Pictures flow through a pipeline into a PDF.
  const piped = await executePipeline([{ tool: tool("image-resize"), options: { width: 200 } }, { tool: tool("jpg-to-png") }, { tool: tool("images-to-pdf") }], { input_file: src.jpg, output_file: at("piped.pdf") });
  assert.equal(piped.ok, true, piped.error);
});

test("PDF passwords and permissions", async () => {
  const { getDocument } = await import("pdfjs-dist/legacy/build/pdf.mjs");
  // pdf.js did not write these files, so it is an independent check that they really are locked.
  const opens = async (file, password) => {
    const task = getDocument({ data: new Uint8Array(fs.readFileSync(file)), password, verbosity: 0 });
    try {
      const doc = await task.promise;
      return { pages: doc.numPages, allowed: await doc.getPermissions() };
    } catch (e) {
      return e.name;
    } finally {
      await task.destroy();
    }
  };
  const save = (id, input_file, options, name) => ok(id, { input_file, options, output_file: at(name) }).then((r) => r.output_file);
  const pw = "--ключ é @x";
  const locked = await save("pdf-protect", a, { password: pw }, "locked.pdf");
  assert.match(fs.readFileSync(locked, "latin1"), /AESV3/);
  assert.equal(await opens(locked), "PasswordException");
  assert.equal(await opens(locked, "wrong"), "PasswordException");
  assert.equal((await opens(locked, pw)).pages, (await widths(a)).length);
  await fails("pdf-protect", { input_file: a }, /options\.password/);
  await fails("pdf-protect", { input_file: locked, options: { password: "x" } }, /already has a password/);
  await fails("pdf-protect", { input_file: png, options: { password: "x" } }, /could not be read/);

  await fails("pdf-unlock", { input_file: locked, options: { password: "wrong" } }, /not the password/);
  await fails("pdf-unlock", { input_file: locked }, /needs its password/);
  await fails("pdf-unlock", { input_file: a }, /not locked/);
  const unlocked = await save("pdf-unlock", locked, { password: pw }, "unlocked.pdf");
  assert.deepEqual([await widths(unlocked), await pageText(unlocked)], [await widths(a), await pageText(a)]);

  const changed = await save("pdf-change-password", locked, { password: pw, new_password: "new" }, "changed.pdf");
  assert.equal(await opens(changed, pw), "PasswordException");
  assert.equal(typeof (await opens(changed, "new")), "object");
  await fails("pdf-change-password", { input_file: locked, options: { password: "wrong", new_password: "new" } }, /not the password/);
  await fails("pdf-change-password", { input_file: a, options: { new_password: "new" } }, /no password yet/);

  const limited = await save("pdf-restrict", a, { owner_password: "boss", block_print: true, block_copy: true }, "limited.pdf");
  const [PRINT, MODIFY, COPY] = [4, 8, 16];
  const { allowed } = await opens(limited);
  assert.deepEqual([PRINT, MODIFY, COPY].map((p) => allowed.has(p)), [false, true, false]);
  await fails("pdf-restrict", { input_file: a, options: { owner_password: "boss" } }, /something to block/);
  await fails("pdf-restrict", { input_file: a, options: { owner_password: "same", open_password: "same", block_print: true } }, /two different/);
  assert.equal(process.exitCode, undefined, "a wrong password must not mark the server as failed");
});

test("pipelines pass files and text between steps", async () => {
  const steps = (...list) => list.map(([id, options]) => ({ tool: tool(id), options }));
  const before = fs.readdirSync(os.tmpdir()).filter((n) => n.startsWith("dropmill-")).length;
  const r = await executePipeline(steps(["pdf-merge"], ["pdf-page-numbers"], ["pdf-watermark", { text: "DRAFT" }]), { input_files: [a, b], output_file: at("p.pdf") });
  assert.equal(r.ok, true, r.error);
  const pages = await pageText(at("p.pdf"));
  assert.equal(pages.length, 10);
  assert.match(pages[9], /w404.*Page 10 \/ 10.*DRAFT/);
  const t = await executePipeline(steps(["text-redactor"], ["hash-generator"]), { input_text: "a@b.co" });
  assert.equal(JSON.parse(t.output_text).sha256, createHash("sha256").update("[REDACTED_EMAIL]").digest("hex"));
  const z = await executePipeline(steps(["json-to-csv"], ["zip-create"]), { input_text: '[{"a":1}]', output_file: at("pipe.zip") });
  assert.equal(z.ok, true, z.error);
  assert.equal(Buffer.from(Object.values(unzipSync(fs.readFileSync(at("pipe.zip"))))[0]).toString(), "a\n1");
  const browser = await executePipeline(steps(["pdf-merge"], ["image-compress"]), { input_files: [a, b], output_file: at("never.pdf") });
  assert.equal(browser.ok, false);
  assert.ok(!fs.existsSync(at("never.pdf")));
  assert.equal(fs.readdirSync(os.tmpdir()).filter((n) => n.startsWith("dropmill-")).length, before, "temporary folders are removed");
});

test("the server is honest over the protocol", () => {
  const call = (id, name, args) => ({ jsonrpc: "2.0", id, method: "tools/call", params: { name, arguments: args } });
  const messages = [
    { jsonrpc: "2.0", id: 1, method: "initialize", params: {} },
    { jsonrpc: "2.0", id: 2, method: "tools/list" },
    call(3, "dropmill_run", { tool_id: "photo-editor", input_file: png }),
    call(4, "dropmill_run", { tool_id: "rot13", input_text: "Hi" }),
    call(5, "dropmill_run", { tool_id: "pdf-extract", input_file: a }),
    call(6, "dropmill_search", { query: "merge pdf" }),
    call(7, "dropmill_pipe", { steps: [{ tool_id: "pdf-merge" }, { tool_id: "pdf-page-numbers" }], input_files: [a, b], output_file: at("rpc.pdf") }),
    call(9, "dropmill_run", { tool_id: "pdf-protect", input_file: a, output_file: at("rpc-locked.pdf"), options: { password: "k" } }),
    call(10, "dropmill_run", { tool_id: "pdf-unlock", input_file: at("rpc-locked.pdf"), options: { password: "no" } }),
    call(8, "dropmill_pipe", { steps: [{ tool_id: "pdf-merge" }, { tool_id: "nope" }], input_files: [a, b] }),
  ];
  const out = spawnSync(process.execPath, [path.join(root, "mcp/server.mjs")], { input: messages.map((m) => JSON.stringify(m)).join("\n") + "\n", encoding: "utf8", timeout: 30000 });
  assert.equal(out.stderr, "");
  const reply = Object.fromEntries(out.stdout.trim().split("\n").map(JSON.parse).map((m) => [m.id, m.result]));
  const count = catalog.filter((t) => runsHere(t.id)).length;
  assert.match(reply[2].tools[0].description, new RegExp(`${count} run directly`));
  assert.match(reply[3].content[0].text, /^NOT RUN/);
  assert.equal(reply[4].content[0].text, "Uv");
  assert.equal(reply[5].isError, true);
  const hits = JSON.parse(reply[6].content[0].text).matches;
  assert.deepEqual([hits[0].id, hits[0].runs_here], ["pdf-merge", true]);
  assert.equal(JSON.parse(reply[7].content[0].text).pipelineStepsCompleted, 2);
  assert.equal(reply[8].isError, true);
  assert.match(reply[9].content[0].text, /AES-256/);
  assert.match(reply[10].content[0].text, /not the password/);
});

test("every tool the server claims to run is covered here", () => {
  assert.deepEqual(HANDLED_IDS.filter((id) => !catalog.some((t) => t.id === id)), []);
  assert.deepEqual(HANDLED_IDS.filter((id) => !covered.has(id)), []);
});

test("the package served by the website has everything the server needs", async () => {
  const { packageFiles, packServer } = await import("../mcp/pack.mjs");
  const files = new Map(packageFiles());
  const about = JSON.parse(files.get("package.json"));
  assert.ok(files.has(about.bin["dropmill-mcp"]) && files.has("mcp/catalog.json"));
  for (const [name, version] of Object.entries(about.dependencies)) assert.ok(version, `${name} has no version`);
  for (const [name, body] of files) {
    if (!name.endsWith(".mjs")) continue;
    for (const [, from] of String(body).matchAll(/(?:^import .*from |require\()"([^"]+)"/gm)) {
      if (from.startsWith("node:")) continue;
      if (from.startsWith(".")) assert.ok(files.has("mcp/" + from.slice(2)), `${name} needs ${from}`);
      else assert.ok(about.dependencies[from], `${name} needs ${from}`);
    }
  }
  // Read it back the way npm does: names, sizes, checksums and no links.
  const tar = zlib.gunzipSync(packServer());
  let at = 0;
  for (const [name, body] of files) {
    const head = Buffer.from(tar.subarray(at, at + 512));
    const text = (from, size) => head.toString("latin1", from, from + size).replace(/\0.*$/s, "").trim();
    assert.deepEqual([text(0, 100), parseInt(text(124, 12), 8), text(156, 1), text(157, 100), text(257, 6)], [`package/${name}`, body.length, "0", "", "ustar"]);
    const sum = parseInt(text(148, 8), 8);
    assert.equal(head.fill(" ", 148, 156).reduce((a, b) => a + b, 0), sum);
    assert.ok(tar.subarray(at + 512, at + 512 + body.length).equals(body));
    at += 512 + Math.ceil(body.length / 512) * 512;
  }
});
