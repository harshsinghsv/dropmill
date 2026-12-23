import DOMPurify from "dompurify";
import { strFromU8, unzipSync } from "fflate";
import { degrees, PDFDocument, type PDFPage } from "pdf-lib";
import { getDocument, GlobalWorkerOptions, OPS, type PDFDocumentProxy } from "pdfjs-dist";
import Turndown from "turndown";
import { PDF_TOOLS } from "../../../../mcp/pdf-engines.mjs";
import { securityTools } from "../../../../mcp/pdf-security.mjs";
import { canvas, open, save } from "./images.ts";
import { fail, num, str, type Field, type Form, type Options, type Result } from "./types.ts";

GlobalWorkerOptions.workerSrc = new URL("pdfjs-dist/build/pdf.worker.min.mjs", import.meta.url).toString();

const bytesOf = async (f: Blob) => new Uint8Array(await f.arrayBuffer());
const pdfFile = (name: string, bytes: Uint8Array) => ({ name, blob: new Blob([bytes as BlobPart], { type: "application/pdf" }) });
const stem = (f?: File) => f?.name.replace(/\.[^.]*$/, "") ?? "document";

/** Run a tool from the module shared with the AI connection. */
async function shared(id: string, files: File[], o: Options, text?: string): Promise<Result> {
  const named = await Promise.all(files.map(async (f) => ({ name: f.name, bytes: await bytesOf(f) })));
  const r = await PDF_TOOLS[id]({ files: named, text }, o);
  if (!r.bytes) return { text: r.text, summary: r.summary };
  const zip = r.mime === "application/zip";
  const files_ = zip ? Object.entries(unzipSync(r.bytes)).map(([name, b]) => pdfFile(name, b)) : [pdfFile(`${stem(files[0])}-${id.replace(/^pdf-/, "")}.pdf`, r.bytes)];
  return { files: files_, summary: zip ? `${files_.length} PDFs` : r.summary };
}
const PDF = ".pdf,application/pdf";
const tool = (id: string, fields: Field[] = [], extra: Partial<Form> = {}, adapt: (o: Options) => Options = (o) => o): Form => ({ input: "files", accept: PDF, fields, run: ({ files, o }) => shared(id, files, adapt(o)), ...extra });
const pages = (label: string, value = ""): Field => ({ key: "pages", label, value, placeholder: "1,3-5,8-" });
const place = (value: string): Field => ({ key: "position", label: "Position", type: "select", value, choices: ["top", "bottom"].flatMap((v) => ["left", "center", "right"].map((h): [string, string] => [`${v}-${h}`, `${v[0].toUpperCase()}${v.slice(1)} ${h}`])) });

export async function openPdf<T>(blob: Blob, use: (doc: PDFDocumentProxy) => Promise<T>): Promise<T> {
  const task = getDocument({ data: await bytesOf(blob) });
  try {
    const doc = await task.promise.catch((e: Error) => fail(e.name === "PasswordException" ? "This PDF is password-protected." : `This PDF could not be opened: ${e.message}`));
    return await use(doc);
  } finally {
    await task.destroy();
  }
}
export async function renderPage(doc: PDFDocumentProxy, n: number, scale: number) {
  const page = await doc.getPage(n);
  const base = page.getViewport({ scale: 1 });
  const viewport = page.getViewport({ scale: Math.min(scale, Math.sqrt(16e6 / (base.width * base.height))) });
  const c = canvas(Math.ceil(viewport.width), Math.ceil(viewport.height));
  await page.render({ canvas: c, viewport }).promise;
  return { c, viewport };
}

// ---------- Text ----------
type Line = { text: string; size: number };
const pageLines = (doc: PDFDocumentProxy) =>
  Promise.all(
    Array.from({ length: doc.numPages }, async (_, i) => {
      const lines: Line[] = [{ text: "", size: 0 }];
      for (const it of (await (await doc.getPage(i + 1)).getTextContent()).items) {
        if (!("str" in it)) continue;
        const line = lines.at(-1)!;
        line.text += it.str;
        if (it.str.trim()) line.size = Math.max(line.size, it.height);
        if (it.hasEOL) lines.push({ text: "", size: 0 });
      }
      return lines.map((l) => ({ ...l, text: l.text.trim() }));
    }),
  );
const readText = async (file: File) => {
  const all = await openPdf(file, pageLines);
  return all.some((p) => p.some((l) => l.text)) ? all : fail("This PDF has no text layer, so it is probably a scan. Use Offline OCR.");
};
const escape = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

// ---------- Layout ----------
const SIZES: Record<string, [number, number]> = { A4: [595.28, 841.89], Letter: [612, 792], A3: [841.89, 1190.55], A5: [419.53, 595.28], Legal: [612, 1008] };
const paper: Field = { key: "paper", label: "Paper", type: "select", choices: Object.keys(SIZES) };
const load = async (f: File) => {
  try {
    return await PDFDocument.load(await bytesOf(f), { updateMetadata: false });
  } catch (e) {
    return fail(/encrypted/i.test((e as Error).message) ? "This PDF is password-protected." : `This PDF could not be opened: ${(e as Error).message}`);
  }
};
const turnOf = (p: PDFPage) => ((p.getRotation().angle % 360) + 360) % 360;
/** Draw a source page inside a box, the right way up and centered. */
async function put(out: PDFDocument, onto: PDFPage, page: PDFPage, x: number, y: number, w: number, h: number) {
  const box = page.getCropBox();
  const turn = turnOf(page);
  const [pw, ph] = turn % 180 ? [box.height, box.width] : [box.width, box.height];
  const k = Math.min(w / pw, h / ph);
  const [cx, cy] = [x + (w - pw * k) / 2, y + (h - ph * k) / 2];
  const [bw, bh] = [box.width * k, box.height * k];
  const at = { 0: [cx, cy], 90: [cx, cy + bw], 180: [cx + bw, cy + bh], 270: [cx + bh, cy] }[turn] ?? [cx, cy];
  // Blank pages have no content to embed.
  if (!page.node.Contents()) return;
  const art = await out.embedPage(page, { left: box.x, bottom: box.y, right: box.x + box.width, top: box.y + box.height });
  onto.drawPage(art, { x: at[0], y: at[1], xScale: k, yScale: k, rotate: degrees(-turn) });
}
const LOST = "Links, comments and form fields are not carried over.";
async function sheets(file: File, groups: (n: number) => (number | null)[][], size: [number, number], cols: number, rows: number, gap: number, name: string): Promise<Result> {
  const src = await load(file);
  const out = await PDFDocument.create();
  for (const group of groups(src.getPageCount())) {
    const sheet = out.addPage(size);
    const [w, h] = [(size[0] - gap * (cols + 1)) / cols, (size[1] - gap * (rows + 1)) / rows];
    for (const [i, n] of group.entries()) if (n !== null) await put(out, sheet, src.getPage(n), gap + (i % cols) * (w + gap), size[1] - (Math.floor(i / cols) + 1) * (h + gap), w, h);
  }
  return { files: [pdfFile(`${stem(file)}-${name}.pdf`, await out.save())], summary: `${out.getPageCount()} sheet(s). ${LOST}` };
}
const GRIDS: Record<string, [number, number, boolean]> = { 2: [2, 1, true], 4: [2, 2, false], 6: [3, 2, true], 9: [3, 3, false], 16: [4, 4, false] };

// ---------- Office files ----------
const officeParts = async (f: File) => {
  try {
    return unzipSync(await bytesOf(f));
  } catch {
    return fail(`${f.name} is not a modern Office file. Save it as DOCX, PPTX or XLSX first.`);
  }
};
const xml = (parts: Record<string, Uint8Array>, name: string) => (parts[name] ? new DOMParser().parseFromString(strFromU8(parts[name]), "application/xml") : null);
const all = (n: Document | Element | null, tag: string) => (n ? [...n.getElementsByTagName(tag)] : []);
const wordText = (p: Element) => all(p, "*").map((e) => (e.nodeName === "w:t" ? e.textContent : e.nodeName === "w:tab" && e.parentNode?.nodeName === "w:r" ? "    " : e.nodeName === "w:br" ? "\n" : "")).join("");
const attr = (n: Element | undefined, name: string) => n?.getAttribute(name) ?? "";
async function docxMarkdown(f: File) {
  const body = all(xml(await officeParts(f), "word/document.xml"), "w:body")[0] ?? fail(`${f.name} is not a Word document.`);
  const paragraph = (p: Element) => {
    const heading = /^(?:heading|title)\s*(\d)?/i.exec(attr(all(p, "w:pStyle")[0], "w:val"));
    const text = wordText(p);
    return !text.trim() ? "" : heading ? "#".repeat(Number(heading[1] ?? 1)) + " " + text : all(p, "w:numPr").length ? "- " + text : text;
  };
  return [...body.children].map((n) => (n.nodeName === "w:p" ? paragraph(n) : n.nodeName === "w:tbl" ? all(n, "w:tr").map((r) => all(r, "w:tc").map((c) => all(c, "w:p").map(wordText).join(" ")).join("  |  ")).join("\n") : "")).join("\n\n");
}
async function pptxSlides(f: File) {
  const parts = await officeParts(f);
  const links = new Map(all(xml(parts, "ppt/_rels/presentation.xml.rels"), "Relationship").map((r) => [attr(r, "Id"), attr(r, "Target")]));
  const slides = all(xml(parts, "ppt/presentation.xml"), "p:sldId").map((s) => xml(parts, "ppt/" + (links.get(attr(s, "r:id")) ?? "").replace(/^\/?(ppt\/)?/, "")));
  if (!slides.length) fail(`${f.name} has no slides.`);
  return slides.map((s) =>
    all(s, "p:sp").map((shape) => {
      const title = /title/i.test(attr(all(shape, "p:ph")[0], "type"));
      return all(shape, "a:p").map((p) => all(p, "a:t").map((t) => t.textContent).join("")).filter((t) => t.trim()).map((t) => (title ? "# " : "- ") + t).join("\n");
    }).filter(Boolean).join("\n\n"),
  );
}
async function xlsxText(f: File) {
  if (/\.(csv|tsv|txt)$/i.test(f.name)) {
    const { default: Papa } = await import("papaparse");
    return Papa.parse<string[]>(await f.text(), { skipEmptyLines: "greedy" }).data.map((r) => r.join("  |  ")).join("\n");
  }
  const parts = await officeParts(f);
  const words = all(xml(parts, "xl/sharedStrings.xml"), "si").map((s) => all(s, "t").filter((t) => t.parentNode?.nodeName !== "rPh").map((t) => t.textContent).join(""));
  const styles = xml(parts, "xl/styles.xml");
  const custom = new Map(all(styles, "numFmt").map((n) => [attr(n, "numFmtId"), attr(n, "formatCode").replace(/"[^"]*"|\[[^\]]*\]|\\./g, "")]));
  const dates = all(all(styles, "cellXfs")[0] ?? null, "xf").map((x) => {
    const id = attr(x, "numFmtId");
    return (+id >= 14 && +id <= 22) || /[ymdhs]/i.test(custom.get(id) ?? "");
  });
  const book = xml(parts, "xl/workbook.xml");
  const from1904 = /^(1|true)$/.test(attr(all(book, "workbookPr")[0], "date1904"));
  const links = new Map(all(xml(parts, "xl/_rels/workbook.xml.rels"), "Relationship").map((r) => [attr(r, "Id"), attr(r, "Target")]));
  const value = (c: Element) => {
    const v = all(c, "v")[0]?.textContent ?? "";
    const type = attr(c, "t").replace(/^n$/, "");
    if (type === "s") return words[+v] ?? "";
    if (type === "inlineStr") return all(c, "t").map((t) => t.textContent).join("");
    if (type === "b") return v === "1" ? "TRUE" : "FALSE";
    if (!type && v && dates[+attr(c, "s")]) {
      const s = new Date(Math.round((Number(v) - (from1904 ? 24107 : 25569)) * 86400) * 1000).toISOString();
      return Number(v) < 1 ? s.slice(11, 16) : Number(v) % 1 ? s.slice(0, 16).replace("T", " ") : s.slice(0, 10);
    }
    return !type && /\.\d{10,}/.test(v) ? String(+Number(v).toPrecision(12)) : v;
  };
  const sheetsFound = all(book, "sheet").map((s) => {
    const rows = all(xml(parts, "xl/" + (links.get(attr(s, "r:id")) ?? "").replace(/^\/?(xl\/)?/, "")), "row").map((r) => {
      const cells: string[] = [];
      for (const c of all(r, "c")) {
        const letters = attr(c, "r").replace(/\d/g, "");
        cells[letters ? [...letters].reduce((n, l) => n * 26 + l.charCodeAt(0) - 64, 0) - 1 : cells.length] = value(c);
      }
      return Array.from(cells, (c) => c ?? "").join("  |  ");
    });
    return `# ${attr(s, "name")}\n\n${rows.join("\n")}`;
  });
  return sheetsFound.length ? sheetsFound.join("\n\n") : fail(`${f.name} is not an Excel workbook.`);
}
const fromMarkdown = async (f: File | undefined, markdown: string, note: string): Promise<Result> => {
  const r = await shared("markdown-to-pdf", f ? [f] : [], {}, markdown.trim() ? markdown : fail("There is no text in this file."));
  return { files: [{ ...r.files![0], name: stem(f) + ".pdf" }], summary: note };
};
const typed = (id: string, sample: string): Form => ({ input: "text", sample, run: async ({ text }) => ({ ...(await shared(id, [], {}, text)) }) });

/** Pictures stored in the PDF, at their original size. */
async function embedded(file: File): Promise<Result> {
  const found = new Map<string, Blob>();
  await openPdf(file, async (doc) => {
    for (let n = 1; n <= doc.numPages; n++) {
      const page = await doc.getPage(n);
      const list = await page.getOperatorList();
      for (const [i, fn] of list.fnArray.entries()) {
        if (fn !== OPS.paintImageXObject) continue;
        const id = String(list.argsArray[i][0]);
        const key = id.startsWith("g_") ? id : `${n}-${id}`;
        if (found.has(key)) continue;
        const im = await new Promise<{ width: number; height: number; bitmap?: ImageBitmap; data?: Uint8Array; kind?: number }>((ok) => (id.startsWith("g_") ? page.commonObjs : page.objs).get(id, ok));
        if (!im) continue;
        const c = canvas(im.width, im.height);
        const g = c.getContext("2d")!;
        if (im.bitmap) g.drawImage(im.bitmap, 0, 0);
        else if (im.data) {
          const d = g.createImageData(im.width, im.height);
          const row = (im.width + 7) >> 3;
          for (let p = 0; p < im.width * im.height; p++) {
            const x = p % im.width;
            const bit = im.kind === 1 ? ((im.data[Math.floor(p / im.width) * row + (x >> 3)] >> (7 - (x & 7))) & 1) * 255 : 0;
            for (let k = 0; k < 4; k++) d.data[p * 4 + k] = im.kind === 1 ? (k < 3 ? bit : 255) : im.kind === 2 ? (k < 3 ? im.data[p * 3 + k] : 255) : im.data[p * 4 + k];
          }
          g.putImageData(d, 0, 0);
        } else continue;
        found.set(key, await save(c));
      }
    }
  });
  if (!found.size) fail("This PDF has no embedded images. Text and line drawings are not images.");
  return { files: [...found.values()].map((blob, i) => ({ name: `image-${String(i + 1).padStart(3, "0")}.png`, blob })), summary: `${found.size} image(s), saved as PNG` };
}
async function compare(files: File[], o: Options): Promise<Result> {
  if (files.length !== 2) fail("Choose exactly two PDFs.");
  return openPdf(files[0], (a) =>
    openPdf(files[1], async (b) => {
      const rows: [string, string][] = [];
      const out: NonNullable<Result["files"]> = [];
      for (let n = 1; n <= Math.max(a.numPages, b.numPages); n++) {
        if (n > a.numPages || n > b.numPages) {
          rows.push([`Page ${n}`, `Only in ${files[n > a.numPages ? 1 : 0].name}`]);
          continue;
        }
        const [p, q] = [(await renderPage(a, n, 1.5)).c, (await renderPage(b, n, 1.5)).c];
        const c = canvas(Math.max(p.width, q.width), Math.max(p.height, q.height));
        const g = c.getContext("2d", { willReadFrequently: true })!;
        const read = (s: HTMLCanvasElement) => {
          g.fillStyle = "#fff", g.fillRect(0, 0, c.width, c.height), g.drawImage(s, 0, 0);
          return g.getImageData(0, 0, c.width, c.height);
        };
        const [x, y] = [read(p), read(q)];
        let changed = 0;
        for (let i = 0; i < x.data.length; i += 4) {
          const [u, v] = [x, y].map((s) => (s.data[i] + s.data[i + 1] + s.data[i + 2]) / 3);
          if (Math.max(...[0, 1, 2].map((k) => Math.abs(x.data[i + k] - y.data[i + k]))) > num(o, "tolerance", 40)) {
            changed++;
            // Red was removed, green was added.
            [x.data[i], x.data[i + 1], x.data[i + 2]] = v > u ? [220, 30, 50] : [20, 150, 70];
          } else for (let k = 0; k < 3; k++) x.data[i + k] = 170 + x.data[i + k] * 0.33;
        }
        rows.push([`Page ${n}`, changed ? `${((changed / (c.width * c.height)) * 100).toFixed(2)}% changed` : "Same"]);
        if (changed) g.putImageData(x, 0, 0), out.push({ name: `difference-page-${n}.png`, blob: await save(c) });
      }
      return { rows, files: out.length ? out : undefined, summary: out.length ? "Red is only in the first PDF. Green is only in the second." : "No visible differences on the shared pages." };
    }),
  );
}

/** PDF encryption runs in qpdf, which is only fetched when one of these tools is used. */
const security = securityTools(async () => {
  const [{ default: createModule }, { default: url }] = await Promise.all([import("@neslinesli93/qpdf-wasm"), import("@neslinesli93/qpdf-wasm/dist/qpdf.wasm?url")]);
  return { createModule: createModule as unknown as (o: object) => Promise<unknown>, options: { locateFile: () => url } };
});
const lock = (id: string, action: string, fields: Field[]): Form => ({
  input: "files",
  accept: PDF,
  fields,
  action,
  run: async ({ files, o: { repeat, ...o } }) => {
    if (fields.some((f) => f.key === "repeat") && repeat !== (o.new_password ?? o.password)) fail("The two passwords are not the same.");
    const r = await security[id]({ files: [{ name: files[0].name, bytes: await bytesOf(files[0]) }] }, o);
    return { files: [pdfFile(`${stem(files[0])}-${{ "pdf-protect": "locked", "pdf-unlock": "unlocked", "pdf-restrict": "restricted" }[id] ?? "new-password"}.pdf`, r.bytes!)], summary: r.summary };
  },
});
const pass = (key: string, label: string): Field => ({ key, label, type: "password" });

const orderFields = [pages("Pages to keep, in order", "1-")];
export const PDF_FORMS: Record<string, Form> = {
  "pdf-protect": lock("pdf-protect", "Protect PDF", [pass("password", "Password"), pass("repeat", "Repeat the password")]),
  "pdf-unlock": lock("pdf-unlock", "Unlock PDF", [pass("password", "Current password (empty if it opens without one)")]),
  "pdf-change-password": lock("pdf-change-password", "Change password", [pass("password", "Current password (empty if it opens without one)"), pass("new_password", "New password"), pass("repeat", "Repeat the new password")]),
  "pdf-restrict": lock("pdf-restrict", "Restrict PDF", [{ key: "block_print", label: "Block printing", type: "checkbox", value: true }, { key: "block_copy", label: "Block copying", type: "checkbox", value: true }, { key: "block_edit", label: "Block editing", type: "checkbox", value: true }, pass("owner_password", "Password to lift the restrictions"), pass("open_password", "Password to open it (optional)")]),
  "pdf-merge": tool("pdf-merge", [{ key: "order", label: "File order (optional)", placeholder: "2,1,3" }], {
    multiple: true,
    run: ({ files, o }) => {
      const order = o.order ? str(o, "order").split(",").map((n) => +n - 1) : files.map((_, i) => i);
      if (order.length !== files.length || new Set(order).size !== files.length || order.some((i) => !files[i])) fail(`List all ${files.length} files once each, such as 2,1,3.`);
      return shared("pdf-merge", order.map((i) => files[i]), {});
    },
  }),
  "pdf-interleave": tool("pdf-interleave", [{ key: "reverse_back", label: "Second file is in reverse order", type: "checkbox" }], { multiple: true, run: ({ files, o }) => (files.length === 2 ? shared("pdf-interleave", files, o) : fail("Choose two PDFs: fronts first, then backs.")) }),
  "pdf-split": tool("pdf-split", [{ key: "how", label: "Split", type: "select", choices: [["every", "Every N pages"], ["ranges", "Into page ranges"]] }, { key: "every", label: "Pages in each file", type: "number", value: 1, min: 1 }, { key: "ranges", label: "Ranges, one file each", placeholder: "1-3, 4-6, 7-" }], {
    run: async ({ files, o }) => {
      if (str(o, "how") !== "ranges") return shared("pdf-split", files, { every: o.every ?? 1 });
      const list = str(o, "ranges").split(",").filter((r) => r.trim());
      if (!list.length) fail("Enter ranges such as 1-3, 4-6.");
      const out = await Promise.all(list.map(async (r) => ({ ...(await shared("pdf-split", files, { pages: r })).files![0], name: `${stem(files[0])}-${r.trim().replace(/\s/g, "")}.pdf` })));
      return { files: out, summary: `${out.length} PDFs` };
    },
  }),
  "pdf-extract": tool("pdf-extract", [pages("Pages to extract", "1")]),
  "pdf-extract-odd-even": tool("pdf-extract-odd-even", [{ key: "which", label: "Keep", type: "select", choices: [["odd", "Odd pages"], ["even", "Even pages"]] }]),
  "pdf-delete-blank": tool("pdf-delete-blank", [pages("Pages to remove")]),
  "pdf-delete-pages": tool("pdf-delete-pages", [pages("Pages to delete")]),
  "pdf-reverse": tool("pdf-reverse"),
  "pdf-duplicate": tool("pdf-duplicate", [pages("Pages to copy", "1")]),
  "pdf-reorder": tool("pdf-reorder", [pages("New order, listing every page", "1-")]),
  "pdf-organizer": tool("pdf-extract", orderFields),
  "pdf-studio": tool("pdf-extract", orderFields),
  "pdf-rotate": tool("pdf-rotate", [{ key: "angle", label: "Turn", type: "select", choices: [["90", "90° right"], ["180", "180°"], ["270", "90° left"]] }, pages("Pages (empty for all)")]),
  "pdf-watermark": tool("pdf-watermark", [{ key: "text", label: "Text", value: "CONFIDENTIAL" }]),
  "pdf-page-numbers": tool("pdf-page-numbers", [{ key: "format", label: "Format: {n} is the page, {total} is the count", value: "Page {n} / {total}" }, { key: "start", label: "First number", type: "number", value: 1, min: 0 }, place("bottom-center")]),
  "pdf-header-footer": tool("pdf-header-footer", [{ key: "header", label: "Header", value: "{file}" }, { key: "footer", label: "Footer: can use {n}, {total}, {date} and {file}", value: "{n} / {total}" }]),
  "pdf-add-date": tool("pdf-add-date", [{ key: "date", label: "Date (empty for today)" }, place("top-right")]),
  "pdf-bates": tool("pdf-bates", [{ key: "prefix", label: "Prefix", value: "ACME-" }, { key: "suffix", label: "Suffix" }, { key: "start", label: "First number", type: "number", value: 1, min: 0 }, { key: "digits", label: "Digits", type: "number", value: 6, min: 1, max: 12 }, place("bottom-right")]),
  "pdf-inspector": tool("pdf-inspector", ["title", "author", "subject"].map((key) => ({ key, label: `New ${key} (optional)` }))),
  ...Object.fromEntries(["pdf-remove-metadata", "pdf-size-analyzer", "pdf-structure", "pdf-page-counter", "pdf-page-dimensions", "pdf-version", "pdf-fonts", "pdf-color-space"].map((id) => [id, tool(id)])),
  "pdf-attachments": {
    input: "files",
    accept: PDF,
    run: ({ files }) =>
      openPdf(files[0], async (doc) => {
        const list = [...((await doc.getAttachments()) ?? new Map())] as [string, { filename?: string }][];
        const found = await Promise.all(list.map(async ([id, a]) => ({ name: (a.filename || id).replace(/[\\/:]/g, "_"), blob: new Blob([(await doc.getAttachmentContent(id)) as unknown as BlobPart]) })));
        return found.length ? { files: found, summary: `${found.length} attachment(s)` } : { summary: "This PDF has no attachments.", rows: [["Attachments", 0]] };
      }),
  },
  "images-to-pdf": {
    input: "files",
    accept: "image/*",
    multiple: true,
    run: async ({ files }) => {
      // JPEG and PNG go in unchanged. JPEGs turned by their EXIF tag, and other formats, are redrawn first.
      const { readExif } = await import("../../../engines/image-files.ts");
      const ready = await Promise.all(files.map(async (f) => {
        const b = await bytesOf(f);
        const png = b[0] === 0x89 && b[1] === 0x50;
        const jpeg = b[0] === 0xff && b[1] === 0xd8;
        if (png || (jpeg && Number(readExif(b).Orientation ?? 1) === 1)) return f;
        return new File([await save(await open(f), jpeg ? "image/jpeg" : "image/png", 0.95)], f.name);
      }));
      return shared("images-to-pdf", ready, {});
    },
  },
  "text-to-pdf": typed("text-to-pdf", "Project notes\n\nBring the latest draft to the review."),
  "markdown-to-pdf": typed("markdown-to-pdf", "# Project notes\n\nBring the **latest draft** to the review.\n\n- Check the figures\n- Share feedback"),
  "html-to-pdf": { input: "text", sample: "<h1>Project notes</h1>\n<p>Bring the <strong>latest draft</strong>.</p>\n<ul><li>Check the figures</li></ul>", run: ({ text }) => fromMarkdown(undefined, new Turndown({ headingStyle: "atx", bulletListMarker: "-" }).turndown(DOMPurify.sanitize(text, { FORBID_TAGS: ["style", "script", "iframe", "form", "img"] })), "Text, headings, lists and links are kept. Page styling, tables and images are not.") },
  "docx-to-pdf": { input: "files", accept: ".docx", run: async ({ files }) => fromMarkdown(files[0], await docxMarkdown(files[0]), "Text, headings, lists and table contents are kept. Fonts, images and exact layout are not.") },
  "pptx-to-pdf": {
    input: "files",
    accept: ".pptx",
    run: async ({ files }) => {
      const slides = await Promise.all((await pptxSlides(files[0])).map(async (s, i) => (await fromMarkdown(files[0], s || `Slide ${i + 1} has no text`, "")).files![0]));
      const merged = slides.length > 1 ? (await shared("pdf-merge", slides.map((s) => new File([s.blob], s.name)), {})).files![0] : slides[0];
      return { files: [{ ...merged, name: stem(files[0]) + ".pdf" }], summary: `${slides.length} slide(s), text only. Images, colors and slide design are not kept.` };
    },
  },
  "xlsx-to-pdf": { input: "files", accept: ".xlsx,.csv,.tsv", run: async ({ files }) => fromMarkdown(files[0], await xlsxText(files[0]), "Every sheet's values, one row per line. Cell styling, column widths and charts are not kept.") },
  "pdf-to-text": { input: "files", accept: PDF, run: async ({ files }) => ({ text: (await readText(files[0])).map((p, i) => `--- Page ${i + 1} ---\n${p.map((l) => l.text).join("\n").trim()}`).join("\n\n") }) },
  "pdf-word-counter": {
    input: "files",
    accept: PDF,
    run: async ({ files }) => {
      const text = (await readText(files[0])).map((p) => p.map((l) => l.text).join(" "));
      const count = (s: string) => [...new Intl.Segmenter(undefined, { granularity: "word" }).segment(s)].filter((w) => w.isWordLike).length;
      const each = text.map(count);
      const words = each.reduce((a, b) => a + b, 0);
      return { rows: [["Words", words], ["Characters", Array.from(text.join("")).length], ["Pages", text.length], ["Reading time", `${Math.max(1, Math.ceil(words / 225))} min`], ...each.map((n, i): [string, string] => [`Page ${i + 1}`, `${n} words`])] };
    },
  },
  "pdf-to-html": {
    input: "files",
    accept: PDF,
    run: async ({ files }) => {
      const doc = await readText(files[0]);
      const sizes = doc.flat().filter((l) => l.text).map((l) => l.size).sort((a, b) => a - b);
      const body = sizes[Math.floor(sizes.length / 2)] || 12;
      const section = (lines: Line[]) => {
        const out: string[] = [];
        let part: string[] = [];
        const flush = () => (part.length && out.push(`<p>${escape(part.join(" "))}</p>`), (part = []));
        for (const l of lines) {
          if (!l.text) flush();
          else if (l.size > body * 1.2) flush(), out.push(l.size > body * 1.6 ? `<h1>${escape(l.text)}</h1>` : `<h2>${escape(l.text)}</h2>`);
          else part.push(l.text);
        }
        return flush(), out.join("\n");
      };
      const html = `<!doctype html>\n<html>\n<head><meta charset="utf-8"><title>${escape(stem(files[0]))}</title></head>\n<body>\n${doc.map((p) => `<section>\n${section(p)}\n</section>`).join("\n")}\n</body>\n</html>`;
      return { text: html, files: [{ name: stem(files[0]) + ".html", blob: new Blob([html], { type: "text/html" }) }] };
    },
  },
  "pdf-images": { input: "files", accept: PDF, run: ({ files }) => embedded(files[0]) },
  "pdf-compare": { input: "files", accept: PDF, multiple: true, fields: [{ key: "tolerance", label: "Ignore small differences", type: "range", value: 40, min: 0, max: 150 }], run: ({ files, o }) => compare(files, o) },
  "pdf-n-up": {
    input: "files",
    accept: PDF,
    fields: [{ key: "n", label: "Pages on each sheet", type: "select", choices: Object.keys(GRIDS) }, paper, { key: "gap", label: "Gap (points)", type: "number", value: 12, min: 0, max: 72 }],
    run: ({ files, o }) => {
      const [cols, rows, wide] = GRIDS[str(o, "n", "2")];
      const [w, h] = SIZES[str(o, "paper", "A4")];
      return sheets(files[0], (n) => Array.from({ length: Math.ceil(n / (cols * rows)) }, (_, s) => Array.from({ length: cols * rows }, (_, i) => (s * cols * rows + i < n ? s * cols * rows + i : null))), wide ? [h, w] : [w, h], cols, rows, num(o, "gap", 12), "n-up");
    },
  },
  "pdf-booklet": {
    input: "files",
    accept: PDF,
    fields: [paper],
    run: async ({ files, o }) => {
      const [w, h] = SIZES[str(o, "paper", "A4")];
      const r = await sheets(files[0], (n) => {
        const total = Math.ceil(n / 4) * 4;
        const page = (i: number) => (i < n ? i : null);
        return Array.from({ length: total / 2 }, (_, i) => (i % 2 ? [page(i), page(total - 1 - i)] : [page(total - 1 - i), page(i)]));
      }, [h, w], 2, 1, 0, "booklet");
      return { ...r, summary: `Print on both sides, flipping on the short edge, then fold. ${r.summary}` };
    },
  },
  "pdf-resize": {
    input: "files",
    accept: PDF,
    fields: [paper],
    run: async ({ files, o }) => {
      const src = await load(files[0]);
      const out = await PDFDocument.create();
      const [w, h] = SIZES[str(o, "paper", "A4")];
      for (const p of src.getPages()) {
        const box = p.getCropBox();
        const wide = box.width > box.height !== (turnOf(p) % 180 === 90);
        const size: [number, number] = wide ? [h, w] : [w, h];
        await put(out, out.addPage(size), p, 0, 0, ...size);
      }
      return { files: [pdfFile(`${stem(files[0])}-${str(o, "paper", "A4")}.pdf`, await out.save())], summary: `${out.getPageCount()} page(s). ${LOST}` };
    },
  },
  "pdf-margins": {
    input: "files",
    accept: PDF,
    fields: [{ key: "mm", label: "Space on every side (mm)", type: "number", value: 15, min: 1, max: 100 }],
    run: async ({ files, o }) => {
      const doc = await load(files[0]);
      const m = (num(o, "mm", 15) * 72) / 25.4;
      if (m <= 0) fail("Enter a size above zero.");
      for (const p of doc.getPages()) {
        const b = p.getCropBox();
        for (const set of ["setMediaBox", "setCropBox"] as const) p[set](b.x - m, b.y - m, b.width + 2 * m, b.height + 2 * m);
      }
      return { files: [pdfFile(`${stem(files[0])}-margins.pdf`, await doc.save())], summary: "Pages are larger; their content is unchanged." };
    },
  },
  "pdf-crop": {
    input: "files",
    accept: PDF,
    fields: [{ key: "auto", label: "Find the white space automatically", type: "checkbox", value: true }, { key: "mm", label: "Margin to keep, or to cut when not automatic (mm)", type: "number", value: 5, min: 0, max: 200 }],
    run: async ({ files, o }) => {
      const doc = await load(files[0]);
      const m = (num(o, "mm", 5) * 72) / 25.4;
      const set = (i: number, x: number, y: number, w: number, h: number) => (w > 10 && h > 10 ? doc.getPage(i).setCropBox(x, y, w, h) : fail("That would cut away a whole page."));
      if (!o.auto) doc.getPages().forEach((p, i) => { const b = p.getCropBox(); set(i, b.x + m, b.y + m, b.width - 2 * m, b.height - 2 * m); });
      else
        await openPdf(files[0], async (view) => {
          for (let n = 1; n <= view.numPages; n++) {
            const { c, viewport } = await renderPage(view, n, 1.5);
            const d = c.getContext("2d")!.getImageData(0, 0, c.width, c.height).data;
            let [l, t, r, b] = [c.width, c.height, -1, -1];
            for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 8 && Math.min(d[i], d[i + 1], d[i + 2]) < 245) {
              const [x, y] = [(i / 4) % c.width, Math.floor(i / 4 / c.width)];
              (l = Math.min(l, x)), (r = Math.max(r, x)), (t = Math.min(t, y)), (b = Math.max(b, y));
            }
            if (r < 0) continue;
            const [p, q] = [viewport.convertToPdfPoint(l, t), viewport.convertToPdfPoint(r + 1, b + 1)];
            const box = doc.getPage(n - 1).getCropBox();
            const [x0, y0] = [Math.max(box.x, Math.min(p[0], q[0]) - m), Math.max(box.y, Math.min(p[1], q[1]) - m)];
            set(n - 1, x0, y0, Math.min(box.x + box.width, Math.max(p[0], q[0]) + m) - x0, Math.min(box.y + box.height, Math.max(p[1], q[1]) + m) - y0);
          }
        });
      return { files: [pdfFile(`${stem(files[0])}-cropped.pdf`, await doc.save())], summary: "The cut area is hidden, not deleted. Use Redact PDF to remove private content." };
    },
  },
  "pdf-sign": {
    input: "files",
    accept: PDF + ",image/*",
    multiple: true,
    fields: [{ key: "name", label: "Type your signature, or also choose an image of it", value: "" }, { key: "page", label: "Page (empty for the last)", type: "number", min: 1 }, { key: "x", label: "From the left (%)", type: "range", value: 60, min: 0, max: 100 }, { key: "y", label: "From the top (%)", type: "range", value: 80, min: 0, max: 100 }, { key: "size", label: "Width (%)", type: "range", value: 30, min: 5, max: 100 }],
    run: async ({ files, o }) => {
      const file = files.find((f) => /\.pdf$/i.test(f.name)) ?? fail("Choose the PDF to sign.");
      const photo = files.find((f) => f.type.startsWith("image/"));
      let art: HTMLCanvasElement;
      if (photo) art = await open(photo);
      else {
        const name = str(o, "name").trim() || fail("Type your signature or choose an image of it.");
        const font = '120px "Segoe Script", "Brush Script MT", "Snell Roundhand", cursive';
        const m = canvas(1, 1).getContext("2d")!;
        m.font = font;
        art = canvas(m.measureText(name).width + 60, 210);
        const g = art.getContext("2d")!;
        (g.font = font), (g.fillStyle = "#14213d"), g.fillText(name, 30, 140);
      }
      const doc = await load(file);
      const total = doc.getPageCount();
      const n = num(o, "page", total);
      if (!Number.isInteger(n) || n < 1 || n > total) fail(`Choose a page from 1 to ${total}.`);
      const page = doc.getPage(n - 1);
      const box = page.getCropBox();
      const turn = turnOf(page);
      const [pw, ph] = turn % 180 ? [box.height, box.width] : [box.width, box.height];
      const w = (pw * num(o, "size", 30)) / 100;
      const h = (w * art.height) / art.width;
      // Position as the page is seen, then convert for pages that are stored turned.
      const vx = Math.min(pw - w, (pw * num(o, "x", 60)) / 100);
      const vy = Math.max(0, ph - (ph * num(o, "y", 80)) / 100 - h);
      const [x, y] = { 0: [vx, vy], 90: [box.width - vy, vx], 180: [box.width - vx, box.height - vy], 270: [vy, box.height - vx] }[turn] ?? [vx, vy];
      page.drawImage(await doc.embedPng(await bytesOf(await save(art))), { x: box.x + x, y: box.y + y, width: w, height: h, rotate: degrees(turn) });
      return { files: [pdfFile(`${stem(file)}-signed.pdf`, await doc.save())], summary: `Signed page ${n}. This is a picture of a signature, not a digital certificate.` };
    },
  },
};
