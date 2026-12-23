// Checks the logic behind the web app's tools. Run with: npm run test:web
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";
import { readExif, stripMetadata, encodeIco } from "../src/engines/image-files.ts";
import { PDFDocument, PDFName, StandardFonts, degrees } from "pdf-lib";
import { applyEdits, readForm } from "../src/engines/pdf-edit.ts";
import { EFFECTS, removeColor, simulateVision } from "../src/engines/pixel-effects.ts";
import { explainCron, nextRuns, parseCron } from "../src/engines/cron.ts";
import * as W from "../src/engines/writing.ts";
import { DATE_FORMS, isoWeek, zonedTime } from "../src/tools/_engines/forms/dates.ts";
import { totals } from "../src/tools/_engines/forms/design.ts";
import { parseCurl } from "../src/tools/_engines/forms/dev.ts";
import { formGroup } from "../src/tools/_engines/forms/routes.ts";
import { decrypt, encrypt, makeKeys, totp } from "../src/tools/_engines/forms/security.ts";
import { SOUND_FORMS } from "../src/tools/_engines/forms/sound.ts";
import { percentile, TEXT_FORMS } from "../src/tools/_engines/forms/text.ts";

const bytes = (s) => new TextEncoder().encode(s);
const run = (id, text = "", o = {}, files = []) => TEXT_FORMS[id].run({ text, files, o });
const rows = async (id, o, text) => Object.fromEntries((await run(id, text, o)).rows);

test("every tool sent to a form has one", async () => {
  const [images, design, pdf] = await Promise.all(["images", "design", "pdf"].map((f) => import(`../src/tools/_engines/forms/${f}.ts`)));
  const forms = { text: TEXT_FORMS, images: images.IMAGE_FORMS, design: design.DESIGN_FORMS, pdf: pdf.PDF_FORMS, sound: SOUND_FORMS };
  const catalog = JSON.parse(fs.readFileSync(new URL("../mcp/catalog.json", import.meta.url), "utf8"));
  const tools = Array.isArray(catalog) ? catalog : catalog.tools;
  for (const t of tools) {
    const group = formGroup(t);
    if (group) assert.ok(forms[group][t.id], `${t.id} has no form in ${group}`);
  }
  for (const [group, list] of Object.entries(forms)) for (const id of Object.keys(list)) assert.equal(formGroup(tools.find((t) => t.id === id) ?? { id, impl: "" }), group, `${id} is never shown`);
});

test("one-time codes match RFC 6238", async () => {
  const secret = "GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ";
  assert.equal(await totp(secret, 59e3, 8), "94287082");
  assert.equal(await totp(secret, 1111111109e3, 8), "07081804");
  assert.equal(await totp(secret, 20000000000e3, 8), "65353130");
});

test("encryption round-trips, rejects a wrong password, and still opens old messages", async () => {
  const sealed = await encrypt(bytes("hello ✓"), "correct horse");
  assert.equal(new TextDecoder().decode(await decrypt(sealed, "correct horse")), "hello ✓");
  await assert.rejects(decrypt(sealed, "wrong horse"), /Wrong password/);
  await assert.rejects(encrypt(bytes("x"), "short"), /at least 8/);
  const iv = new Uint8Array(12).fill(7);
  const key = await crypto.subtle.importKey("raw", bytes("old".padEnd(32, "0")), "AES-GCM", false, ["encrypt"]);
  const body = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, bytes("legacy")));
  assert.equal(new TextDecoder().decode(await decrypt(new Uint8Array([...iv, ...body]), "old")), "legacy");
});

test("SSH keys are accepted by OpenSSH", async (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "dropmill-"));
  t.after(() => fs.rmSync(dir, { recursive: true }));
  for (const alg of ["ed25519", "rsa-2048"]) {
    const k = await makeKeys(alg, "me@here");
    const file = path.join(dir, alg);
    fs.writeFileSync(file, k.sshPrivate, { mode: 0o600 });
    let derived;
    try {
      derived = execFileSync("ssh-keygen", ["-y", "-P", "", "-f", file], { encoding: "utf8" });
    } catch (e) {
      if (e.code === "ENOENT") return t.skip("ssh-keygen is not installed");
      throw e;
    }
    assert.equal(derived.trim().split(" ")[1], k.sshPublic.split(" ")[1]);
  }
});

test("signed JWTs verify", async () => {
  const { text } = await run("jwt-generator", '{"sub":"1"}', { secret: "k", alg: "HS256" });
  const [h, p, s] = text.split(".");
  const key = await crypto.subtle.importKey("raw", bytes("k"), { name: "HMAC", hash: "SHA-256" }, false, ["verify"]);
  assert.ok(await crypto.subtle.verify("HMAC", key, Buffer.from(s, "base64url"), bytes(`${h}.${p}`)));
});

test("dates", async () => {
  assert.deepEqual([isoWeek(Date.UTC(2027, 0, 1)), isoWeek(Date.UTC(2024, 11, 30))].map((w) => [w.year, w.week]), [[2026, 53], [2025, 1]]);
  assert.equal(new Date(zonedTime("2026-07-01T12:00", "America/New_York")).toISOString(), "2026-07-01T16:00:00.000Z");
  assert.equal(new Date(zonedTime("2026-12-01T12:00", "Asia/Kolkata")).toISOString(), "2026-12-01T06:30:00.000Z");
  assert.equal((await rows("date-difference", { from: "2024-01-31", to: "2024-03-01" }))["Years, months, days"], "0 years, 1 months, 1 days");
  assert.equal((await rows("working-days", { from: "2026-12-21", to: "2026-12-27", holidays: "2026-12-25" }))["Working days"], 4);
  assert.equal((await rows("add-days", { from: "2026-12-25", days: 1, business: true })).Date, "2026-12-28");
  assert.equal((await DATE_FORMS["duration-calculator"].run({ text: "1h 30m\n-2:00:00", files: [], o: {} })).rows[0][1], "-0:30:00");
});

test("cron schedules", () => {
  const runs = (c, n = 3, from = new Date(2026, 11, 23, 10, 0)) => nextRuns(parseCron(c), from, n).map((d) => `${d.getMonth() + 1}/${d.getDate()} ${d.getHours()}:${d.getMinutes()}`);
  assert.deepEqual(runs("0 9 * * 1-5"), ["12/24 9:0", "12/25 9:0", "12/28 9:0"]);
  assert.deepEqual(runs("*/20 10 * * *"), ["12/23 10:20", "12/23 10:40", "12/24 10:0"]);
  assert.deepEqual(runs("0 0 25 * mon"), ["12/25 0:0", "12/28 0:0", "1/4 0:0"]);
  assert.deepEqual(runs("0 0 * * 7", 1), ["12/27 0:0"]);
  assert.equal(nextRuns(parseCron("0 0 29 2 *"), new Date(2097, 0, 1), 1)[0].getFullYear(), 2104);
  assert.deepEqual(runs("0 0 31 2 *"), []);
  assert.equal(explainCron(parseCron("0 9 * * 1-5")), "At 09:00, on weekdays.");
  assert.equal(explainCron(parseCron("@monthly")), "At 00:00, on day 1 of the month.");
  assert.throws(() => parseCron("60 * * * *"), /not a valid minute/);
  assert.throws(() => parseCron("* * * *"), /five fields/);
});

test("case, cleanup and wording", async () => {
  assert.equal(W.CASES.snake("parseHTTPResponse v2\nfoo-bar"), "parse_http_response_v2\nfoo_bar");
  assert.equal(W.CASES.sentence("HELLO THERE. how ARE you?"), "Hello there. How are you?");
  assert.equal(W.plain(W.fancy("the quick", "italic")), "the quick");
  assert.equal(W.CLEANERS.urls("See https://a.com/x_(y), or https://b.com."), "https://a.com/x_(y)\nhttps://b.com");
  assert.equal(W.CLEANERS.stripHtml("<p>1 < 2 &amp; 3</p><script>x</script>"), "1 < 2 & 3");
  assert.equal((await run("number-to-words", "", { value: "-1000001.05" })).text, "minus one million one point zero five");
  assert.equal((await run("amount-in-words", "", { value: "1.01", currency: "INR" })).text, "One rupee and one paisa only");
  assert.equal((await rows("roman-numerals", { value: "MCMXCIV" })).Number, 1994);
  assert.throws(() => run("roman-numerals", "", { value: "IIII" }), /not a Roman/);
  assert.equal((await rows("number-base-converter", { value: "0xff", from: 16, to: 3 }))["Base 3"], "100110");
});

test("minifiers leave quoted text and meaning alone", () => {
  assert.equal(W.minifySql("SELECT 'a  -- b' -- note\nFROM t /* x */ WHERE a = 1"), "SELECT 'a  -- b' FROM t WHERE a = 1");
  assert.equal(W.minifyCss('a :hover { content: "x : y"; width: calc(1px + 2px) } /* n */'), 'a :hover{content:"x : y";width:calc(1px + 2px)}');
  assert.equal(W.minifyHtml("<p>a <b>b</b> c</p>\n<pre>  x\n  y</pre><!-- n -->"), "<p>a <b>b</b> c</p> <pre>  x\n  y</pre>");
  assert.match(W.formatSqlText("select a from t where s = 'x from y'"), /'x from y'/);
});

test("diffs", () => {
  assert.equal(W.diffLines("a\nb\nc", "a\nx\nc\nd").map((d) => d.kind + d.line).join("|"), " a|-b|+x| c|+d");
  assert.ok(W.diffLines("same", "same").every((d) => d.kind === " "));
});

test("developer tools", async () => {
  assert.deepEqual(parseCurl(`curl 'https://a.com/x' -H "X-A: it's" --data-raw '{"a":"b c"}' --compressed`), { method: "POST", url: "https://a.com/x", headers: [["X-A", "it's"], ["Content-Type", "application/x-www-form-urlencoded"]], body: '{"a":"b c"}' });
  assert.throws(() => parseCurl("curl -F a=@b https://a.com"), /not supported/);
  assert.match((await rows("semver-calculator", { version: "1.0.0-alpha.2", other: "1.0.0-alpha.10" })).Comparison, /older/);
  assert.equal((await rows("semver-calculator", { version: "2.0.0-rc.1" }))["Next major"], "2.0.0");
});

test("statistics match known values", async () => {
  assert.equal(percentile([1, 2, 3, 4], 25), 1.75);
  const r = await rows("statistics-calculator", {}, "2 4 4 4 5 5 7 9");
  assert.equal(r["Population standard deviation"], 2);
  assert.equal(r.Mode, "4");
});

test("invoice totals round to cents", () => {
  assert.deepEqual(totals([{ quantity: 3, price: 0.335 }, { quantity: 1, price: 10 }], 10, 18, 2), { lines: [1.01, 10], subtotal: 11.01, off: 1.1, added: 1.78, total: 11.69 });
});

test("photo metadata is read, then removed without touching the picture", () => {
  const tiff = [0x4d, 0x4d, 0, 42, 0, 0, 0, 8, 0, 1, 1, 0x12, 0, 3, 0, 0, 0, 1, 0, 6, 0, 0, 0, 0, 0, 0];
  const exif = [0xff, 0xe1, 0, 8 + tiff.length, 69, 120, 105, 102, 0, 0, ...tiff];
  const comment = [0xff, 0xfe, 0, 6, 1, 2, 3, 4];
  const scan = [0xff, 0xda, 0, 2, 9, 8, 7, 0xff, 0xd9];
  const jpeg = new Uint8Array([0xff, 0xd8, ...exif, ...comment, ...scan]);
  assert.equal(readExif(jpeg).Orientation, "6");
  const clean = stripMetadata(jpeg);
  assert.equal(clean.removed, 2);
  assert.deepEqual([...clean.bytes.slice(-scan.length)], scan);
  assert.deepEqual(Object.keys(readExif(clean.bytes)), ["Orientation"]);
  assert.throws(() => stripMetadata(bytes("GIF89a......")), /JPEG, PNG and WebP/);
  const ico = encodeIco([{ size: 16, png: bytes("one") }, { size: 256, png: bytes("two!") }]);
  assert.deepEqual([ico[4], ico[6], ico[22], ico[18]], [2, 16, 0, 38]);
});

test("pixel effects", () => {
  // Like a browser's ImageData, whose size is on the prototype and is lost when spread.
  class Picture {
    #w; #h;
    constructor(data, w, h) { this.data = data; this.#w = w; this.#h = h; }
    get width() { return this.#w; }
    get height() { return this.#h; }
  }
  const picture = (...px) => new Picture(new Uint8ClampedArray(px.flat()), px.length, 1);
  const o = { amount: 100, dark: "#000000", light: "#ffffff" };
  for (const fn of Object.values(EFFECTS)) {
    const p = picture([200, 40, 40, 255], [10, 200, 90, 128]);
    fn(p, { ...o, amount: 50 });
    assert.equal(p.data.length, 8);
  }
  const edge = picture(...Array.from({ length: 40 }, (_, i) => (i < 20 ? [60, 60, 60, 255] : [230, 230, 230, 255])));
  EFFECTS.sketch(edge, o);
  assert.ok(edge.data[19 * 4] < 200, "a sketch draws a line at an edge");
  assert.ok(edge.data[0] > 250, "and leaves flat areas white");
  const inverted = picture([200, 40, 0, 77]);
  EFFECTS.invert(inverted, o);
  assert.deepEqual([...inverted.data], [55, 215, 255, 77]);
  const white = picture([255, 255, 255, 255]);
  simulateVision(white, "deuteranopia");
  assert.deepEqual([...white.data], [255, 255, 255, 255]);
  // The white pixel in the middle does not touch an edge, so only a global removal clears it.
  const make = () => new Picture(picture(...Array.from({ length: 25 }, (_, i) => (i === 12 || [0, 4].includes(i % 5) || i < 5 || i > 19 ? [255, 255, 255, 255] : [0, 0, 0, 255]))).data, 5, 5);
  const [edges, all] = [make(), make()];
  removeColor(edges, [255, 255, 255], 20, true), removeColor(all, [255, 255, 255], 20, false);
  assert.deepEqual([edges.data[3], edges.data[51], all.data[51]], [0, 255, 0]);
});

test("sounds are valid WAV files of the right length", async () => {
  const { files } = await SOUND_FORMS["binaural-beats"].run({ text: "", files: [], o: { seconds: 1, hz: 200, beat: 8 } });
  const b = Buffer.from(await files[0].blob.arrayBuffer());
  assert.equal(b.toString("latin1", 0, 4) + b.readUInt16LE(22), "RIFF2");
  assert.equal(b.length, 44 + 44100 * 4);
  assert.throws(() => SOUND_FORMS["dtmf-generator"].run({ text: "", files: [], o: { digits: "12x" } }), /keys/);
});

// ---------- PDF editing ----------
const JPG = new Uint8Array(Buffer.from("/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////wAALCAABAAEBAREA/8QAFAABAAAAAAAAAAAAAAAAAAAAA//EABQQAQAAAAAAAAAAAAAAAAAAAAD/2gAIAQEAAD8AN//Z", "base64"));
const PNG = new Uint8Array(Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==", "base64"));
async function samplePdf() {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  for (let i = 1; i <= 3; i++) doc.addPage([300, 400]).drawText(`SECRET${i} words`, { x: 40, y: 300, size: 20, font });
  return doc;
}
async function look(bytes) {
  const { getDocument } = await import("pdfjs-dist/legacy/build/pdf.mjs");
  const task = getDocument({ data: new Uint8Array(bytes), verbosity: 0 });
  const doc = await task.promise;
  const pages = [];
  for (let n = 1; n <= doc.numPages; n++) {
    const page = await doc.getPage(n);
    pages.push({ text: (await page.getTextContent()).items.map((i) => i.str).join(" ").trim(), items: (await page.getTextContent()).items, notes: await page.getAnnotations(), view: page.getViewport({ scale: 1 }) });
  }
  await task.destroy();
  return pages;
}
/** Every stream in the file, unpacked, so nothing can hide in one. */
async function everything(bytes) {
  const { PDFRawStream, decodePDFRawStream } = await import("pdf-lib");
  const doc = await PDFDocument.load(bytes);
  return doc.context.enumerateIndirectObjects().map(([, o]) => {
    if (!(o instanceof PDFRawStream)) return o.toString();
    try {
      return o.dict.toString() + Buffer.from(decodePDFRawStream(o).decode()).toString("latin1");
    } catch {
      return o.dict.toString();
    }
  }).join("\n");
}
const hexText = (s) => Buffer.from(s, "latin1").toString("hex").toUpperCase();
const mark = (o) => ({ id: 1, page: 0, x: 0.1, y: 0.1, w: 0.2, h: 0.1, color: "#ff0000", size: 12, ...o });

test("PDF text lands where it was placed, also on turned pages", async () => {
  for (const turn of [0, 90, 180, 270]) {
    const doc = await samplePdf();
    doc.getPage(0).setRotation(degrees(turn));
    const [page] = await look(await applyEdits(await doc.save(), { marks: [mark({ kind: "text", text: "Hello", x: 0.25, y: 0.5 })] }));
    const item = page.items.find((i) => i.str === "Hello");
    const [x, y] = page.view.convertToViewportPoint(item.transform[4], item.transform[5]);
    assert.ok(Math.abs(x - page.view.width * 0.25) < 0.5 && Math.abs(y - (page.view.height * 0.5 + 12 * 0.95)) < 0.5, `${turn}: ${x}, ${y}`);
  }
  await assert.rejects(applyEdits(await (await samplePdf()).save(), { marks: [mark({ kind: "text", text: "नमस्ते" })] }), /cannot print/);
  let asked;
  await applyEdits(await (await samplePdf()).save(), { marks: [mark({ kind: "text", text: "नमस्ते" })] }, { drawText: async (t) => ((asked = t), { png: PNG, width: 40, height: 15 }) });
  assert.equal(asked, "नमस्ते");
});

test("PDF comments are real annotations", async () => {
  const marks = [
    mark({ id: 1, kind: "highlight" }),
    mark({ id: 2, kind: "underline", size: 1 }),
    mark({ id: 3, kind: "ink", strokes: [[[0.1, 0.1], [0.2, 0.3]]] }),
    mark({ id: 4, kind: "note", text: "Check this ✓ नमस्ते" }),
  ];
  const [page, other] = await look(await applyEdits(await (await samplePdf()).save(), { marks }));
  assert.deepEqual(page.notes.map((n) => n.subtype), ["Highlight", "Underline", "Ink", "Text"]);
  assert.equal(page.notes[3].contentsObj.str, "Check this ✓ नमस्ते");
  const near = (got, want) => got.every((v, i) => Math.abs(v - want[i]) < 0.1);
  assert.ok(near(page.notes[0].rect, [30, 320, 90, 360]), page.notes[0].rect.join());
  assert.equal(other.notes.length, 0);
  assert.match(page.text, /SECRET1/);
});

test("PDF pages can be moved, turned and deleted, and deleted ones are gone", async () => {
  const doc = await samplePdf();
  // A link on page 1 that points at page 2 must not carry page 2 along.
  const link = doc.context.obj({ Type: "Annot", Subtype: "Link", Rect: [0, 0, 9, 9], Dest: [doc.getPage(1).ref, "Fit"] });
  doc.getPage(0).node.addAnnot(doc.context.register(link));
  const out = await applyEdits(await doc.save(), { marks: [], pages: [{ from: 2, turns: 1 }, { from: 0, turns: 0 }] });
  const pages = await look(out);
  assert.deepEqual(pages.map((p) => [p.text, p.view.width]), [["SECRET3 words", 400], ["SECRET1 words", 300]]);
  const raw = await everything(out);
  assert.ok(raw.includes(hexText("SECRET1")) && !raw.includes(hexText("SECRET2")));
  await assert.rejects(applyEdits(await doc.save(), { marks: [], pages: [] }), /at least one page/);
});

test("PDF blackouts remove what is underneath", async () => {
  const doc = await samplePdf();
  // Two pages sharing one list of pictures, the way many apps write them.
  const png = await doc.embedPng(PNG);
  await png.embed();
  const tag = doc.context.register(doc.context.stream("SECRETPICTURE", { Type: "XObject", Subtype: "Form", BBox: [0, 0, 1, 1] }));
  const shared = doc.getPage(0).node.Resources().clone(doc.context);
  shared.set(PDFName.of("XObject"), doc.context.obj({ Hid: tag, Ok: png.ref }));
  const ref = doc.context.register(shared);
  doc.getPage(0).node.set(PDFName.of("Resources"), ref);
  doc.getPage(1).node.set(PDFName.of("Resources"), ref);
  doc.getPage(1).node.addContentStream(doc.context.register(doc.context.stream("q 9 0 0 9 0 0 cm /Ok Do Q")));
  const calls = [];
  const out = await applyEdits(await doc.save(), { marks: [mark({ kind: "redact" })] }, { burn: async (pdf, n, boxes) => (calls.push([n, boxes.length]), JPG) });
  assert.deepEqual(calls, [[1, 1]]);
  assert.deepEqual((await look(out)).map((p) => p.text), ["", "SECRET2 words", "SECRET3 words"]);
  const raw = await everything(out);
  assert.ok(raw.includes(hexText("SECRET2")) && !raw.includes(hexText("SECRET1")) && !raw.includes("SECRETPICTURE"));
  assert.match(raw, /\/Ok \d+ 0 R/, "a picture the page uses stays");
  await assert.rejects(applyEdits(await doc.save(), { marks: [mark({ kind: "redact" })] }), /renderer/);
});

test("PDF forms can be read and filled", async () => {
  const doc = await samplePdf();
  const form = doc.getForm();
  form.createTextField("Name").addToPage(doc.getPage(0), { x: 10, y: 10, width: 100, height: 20 });
  form.createCheckBox("Agree").addToPage(doc.getPage(0), { x: 10, y: 40, width: 12, height: 12 });
  const pick = form.createDropdown("Size");
  pick.addOptions(["S", "M"]);
  pick.addToPage(doc.getPage(0), { x: 10, y: 70, width: 60, height: 20 });
  const bytes = await doc.save();
  assert.deepEqual(readForm(await PDFDocument.load(bytes)).map((f) => [f.name, f.kind, f.value]), [["Name", "text", ""], ["Agree", "checkbox", false], ["Size", "choice", ""]]);
  const answers = { Name: "Asha", Agree: true, Size: "M" };
  const filled = await applyEdits(bytes, { marks: [], form: answers });
  assert.deepEqual(Object.fromEntries(readForm(await PDFDocument.load(filled)).map((f) => [f.name, f.value])), answers);
  const moved = await applyEdits(bytes, { marks: [], form: answers, pages: [{ from: 1, turns: 0 }, { from: 0, turns: 0 }] });
  assert.match(await everything(moved), new RegExp(hexText("Asha")), "answers stay when pages move");
});
