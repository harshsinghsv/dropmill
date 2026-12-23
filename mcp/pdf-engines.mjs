// PDF tools shared by the MCP server and the web app. No Node-only code.
// Files arrive as { name, bytes }. Handlers return { bytes, mime, summary } or { text, summary }, or throw.
import { zipSync } from "fflate";
import { degrees, PDFArray, PDFDict, PDFDocument, PDFName, PDFRawStream, PDFRef, rgb, StandardFonts } from "pdf-lib";

const PDF = "application/pdf";
const json = (value, summary) => ({ text: JSON.stringify(value, null, 2), summary });
const binary = (bytes, mime, summary) => ({ bytes, mime, summary });
const latin1 = (bytes) => new TextDecoder("latin1").decode(bytes);
const fail = (message) => {
  throw new Error(message);
};
const filesOf = (args, min = 1) => (args.files.length >= min ? args.files : fail(min > 1 ? `Provide at least ${min} files in input_files.` : "Provide input_file."));
const whole = (value, name, min, max) => {
  const n = Number(value);
  return Number.isInteger(n) && n >= min && n <= max ? n : fail(`options.${name} must be a whole number from ${min} to ${max}.`);
};

async function loadPdf(file) {
  try {
    return await PDFDocument.load(file.bytes, { updateMetadata: false });
  } catch (e) {
    return fail(`${file.name}: ${/encrypted/i.test(e.message) ? "this PDF is password-protected" : e.message}`);
  }
}
const savePdf = async (doc, summary) => binary(await doc.save(), PDF, summary);
async function pickPages(src, indices) {
  const doc = await PDFDocument.create();
  for (const page of await doc.copyPages(src, indices)) doc.addPage(page);
  return doc;
}
/** "1,3-5,8-" to zero-based page indices, in the order given. */
function pageList(spec, total) {
  if (spec === undefined || String(spec).trim() === "") fail(`Set options.pages, such as "1,3-5". This PDF has ${total} pages.`);
  return String(spec).split(",").flatMap((raw) => {
    const m = /^\s*(\d+)\s*(?:(-)\s*(\d*)\s*)?$/.exec(raw);
    const first = m ? +m[1] : 0;
    const last = m ? (m[2] ? +(m[3] || total) : first) : 0;
    if (first < 1 || last < first || last > total) fail(`"${raw.trim()}" is not a valid page or range. This PDF has ${total} pages.`);
    return Array.from({ length: last - first + 1 }, (_, i) => first - 1 + i);
  });
}
const extractPages = async (args, o) => {
  const src = await loadPdf(filesOf(args)[0]);
  const doc = await pickPages(src, pageList(o.pages, src.getPageCount()));
  return savePdf(doc, `Kept ${doc.getPageCount()} of ${src.getPageCount()} pages`);
};
const deletePages = async (args, o) => {
  const src = await loadPdf(filesOf(args)[0]);
  const drop = new Set(pageList(o.pages, src.getPageCount()));
  const keep = src.getPageIndices().filter((i) => !drop.has(i));
  if (!keep.length) fail("That would delete every page.");
  return savePdf(await pickPages(src, keep), `Deleted ${drop.size} page(s); ${keep.length} left`);
};
const reorder = (order) => async (args, o) => {
  const src = await loadPdf(filesOf(args)[0]);
  const doc = await pickPages(src, order(src.getPageCount(), o));
  return savePdf(doc, `${doc.getPageCount()} pages`);
};

/** The page as a reader sees it: its size, and how to turn a point on it into the page's own coordinates. */
function asSeen(page) {
  const { x, y, width: w, height: h } = page.getCropBox();
  const turn = ((page.getRotation().angle % 360) + 360) % 360;
  const at = { 90: (a, b) => [w - b, a], 180: (a, b) => [w - a, h - b], 270: (a, b) => [b, h - a] }[turn] ?? ((a, b) => [a, b]);
  return {
    width: turn % 180 ? h : w,
    height: turn % 180 ? w : h,
    place: (a, b, angle = 0) => ({ x: x + at(a, b)[0], y: y + at(a, b)[1], rotate: degrees(turn + angle) }),
  };
}
/** Draw one line of text on every page. Standard PDF fonts only cover Western European characters. */
async function stamp(args, draw) {
  const doc = await loadPdf(filesOf(args)[0]);
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const pages = doc.getPages();
  pages.forEach((page, i) => {
    const { width, height, place } = asSeen(page);
    for (const { value, position, size = 10 } of draw(i + 1, pages.length)) {
      checkFont(font, value);
      const [v, h] = position.split("-");
      const w = font.widthOfTextAtSize(value, size);
      page.drawText(value, {
        ...place(h === "left" ? 24 : h === "right" ? width - w - 24 : (width - w) / 2, v === "top" ? height - 28 : 18),
        size,
        font,
        color: rgb(0.3, 0.3, 0.35),
      });
    }
  });
  return savePdf(doc, `Stamped ${pages.length} page(s)`);
}
function checkFont(font, value) {
  try {
    font.encodeText(value);
  } catch {
    fail("This text has characters the built-in PDF font cannot print, such as Hindi, Chinese or emoji.");
  }
}
function position(value, fallback) {
  const p = String(value ?? fallback);
  return /^(top|bottom)-(left|center|right)$/.test(p) ? p : fail("options.position must look like bottom-center or top-right.");
}
const today = () => {
  const d = new Date();
  return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((n) => String(n).padStart(2, "0")).join("-");
};

/** Plain text, or Markdown when `markdown` is set: headings, bullets, quotes and code get simple styling. */
async function textPdf(source, markdown) {
  if (!source.trim()) fail("Provide input_text or input_file.");
  const doc = await PDFDocument.create();
  const [body, bold, mono] = await Promise.all([StandardFonts.Helvetica, StandardFonts.HelveticaBold, StandardFonts.Courier].map((f) => doc.embedFont(f)));
  let page = doc.addPage([612, 792]);
  let y = 740;
  let code = false;
  for (const raw of source.replaceAll("\t", "    ").split(/\r?\n/)) {
    let [line, font, size, x] = [raw, body, 12, 48];
    if (markdown) {
      if (/^\s*```/.test(raw)) {
        code = !code;
        continue;
      }
      const heading = !code && /^(#{1,6})\s+(.*)$/.exec(raw);
      if (code) [font, size, x] = [mono, 10, 60];
      else {
        if (heading) [line, font, size] = [heading[2], bold, [24, 19, 16, 14, 12, 12][heading[1].length - 1]];
        else if (/^\s*[-*+]\s+/.test(raw)) [line, x] = [raw.replace(/^\s*[-*+]\s+/, "• "), 60];
        else if (/^>\s?/.test(raw)) [line, x] = [raw.replace(/^>\s?/, ""), 66];
        line = line.replace(/!?\[([^\]]*)\]\(([^)\s]+)[^)]*\)/g, "$1 ($2)").replace(/(\*\*|__)(.+?)\1/g, "$2").replace(/(?<![\w*])\*([^*\s][^*]*)\*(?![\w*])/g, "$1").replace(/`([^`]+)`/g, "$1");
      }
    }
    checkFont(font, line);
    const lines = [];
    let current = "";
    for (let word of line.split(/(?<= )/)) {
      if (current && font.widthOfTextAtSize((current + word).trimEnd(), size) > 564 - x) {
        lines.push(current);
        current = "";
      }
      while (font.widthOfTextAtSize(word.trimEnd(), size) > 564 - x) {
        let n = 1;
        while (font.widthOfTextAtSize(word.slice(0, n + 1), size) <= 564 - x) n++;
        lines.push(word.slice(0, n));
        word = word.slice(n);
      }
      current += word;
    }
    for (const part of [...lines, current]) {
      if (y < 48) {
        page = doc.addPage([612, 792]);
        y = 740;
      }
      if (part.trim()) page.drawText(part.trimEnd(), { x, y, size, font });
      y -= size * 1.5;
    }
  }
  return savePdf(doc, `${doc.getPageCount()} page(s)${markdown ? ", basic Markdown styling (no tables or images)" : ""}`);
}

const PAPERS = { Letter: [612, 792], Legal: [612, 1008], Tabloid: [792, 1224], A3: [842, 1191], A4: [595, 842], A5: [420, 595] };
async function describePdf(file) {
  const { bytes } = file;
  const doc = await loadPdf(file);
  const ctx = doc.context;
  const objects = ctx.enumerateIndirectObjects();
  const dictOf = (o) => (o instanceof PDFRawStream ? o.dict : o instanceof PDFDict ? o : null);
  const val = (dict, key) => dict?.lookup(PDFName.of(key));
  const name = (dict, key) => {
    const v = val(dict, key);
    return v instanceof PDFName ? v.decodeText() : undefined;
  };
  const string = (dict, key) => val(dict, key)?.decodeText?.();
  const fontRefs = new Set();
  const found = { fonts: [], images: [], attachments: [], annotations: {} };
  const each = objects.map(([ref, o]) => [ref, o, dictOf(o)]).filter(([, , d]) => d);
  for (const [, , d] of each)
    for (const k of ["FontFile", "FontFile2", "FontFile3"]) if (d.get(PDFName.of(k)) instanceof PDFRef) fontRefs.add(d.get(PDFName.of(k)).toString());
  const sizes = { images: 0, fonts: 0, otherStreams: 0 };
  for (const [ref, o, d] of each) {
    if (name(d, "Type") === "Font" && !/^CIDFont/.test(name(d, "Subtype") ?? "")) {
      const kids = val(d, "DescendantFonts");
      const desc = val(kids instanceof PDFArray ? kids.lookup(0) : d, "FontDescriptor");
      found.fonts.push({ name: name(d, "BaseFont") ?? null, type: name(d, "Subtype") ?? null, embedded: ["FontFile", "FontFile2", "FontFile3"].some((k) => val(desc, k)) });
    }
    if (o instanceof PDFRawStream) {
      const image = name(d, "Subtype") === "Image";
      sizes[image ? "images" : fontRefs.has(ref.toString()) ? "fonts" : "otherStreams"] += o.contents.length;
      if (image) {
        const cs = val(d, "ColorSpace");
        const label = cs instanceof PDFArray ? cs.lookup(0) : cs;
        found.images.push({ width: val(d, "Width")?.asNumber?.(), height: val(d, "Height")?.asNumber?.(), colorSpace: label instanceof PDFName ? label.decodeText() : null, bytes: o.contents.length });
      }
    }
    const embedded = val(d, "EF");
    if (embedded) {
      const stream = val(embedded, "UF") ?? val(embedded, "F");
      found.attachments.push({ name: string(d, "UF") ?? string(d, "F") ?? null, storedBytes: stream instanceof PDFRawStream ? stream.contents.length : null });
    }
  }
  const pages = doc.getPages().map((p, i) => {
    const notes = p.node.Annots();
    for (let k = 0; k < (notes?.size() ?? 0); k++) {
      const type = name(notes.lookup(k), "Subtype") ?? "Unknown";
      found.annotations[type] = (found.annotations[type] ?? 0) + 1;
    }
    const { width, height } = p.getSize();
    const [a, b] = [Math.min(width, height), Math.max(width, height)];
    const paper = Object.entries(PAPERS).find(([, [w, h]]) => Math.abs(w - a) < 3 && Math.abs(h - b) < 3)?.[0] ?? "Custom";
    const rotation = ((p.getRotation().angle % 360) + 360) % 360;
    return { page: i + 1, width: +width.toFixed(2), height: +height.toFixed(2), unit: "pt", paper, orientation: width === height ? "square" : (width > height) !== (rotation % 180 === 90) ? "landscape" : "portrait", rotation };
  });
  const info = {
    title: doc.getTitle() ?? null,
    author: doc.getAuthor() ?? null,
    subject: doc.getSubject() ?? null,
    keywords: doc.getKeywords() ?? null,
    creator: doc.getCreator() ?? null,
    producer: doc.getProducer() ?? null,
  };
  const version = {
    version: name(doc.catalog, "Version") ?? /%PDF-(\d\.\d)/.exec(latin1(bytes.subarray(0, 1024)))?.[1] ?? null,
    tagged: String(val(val(doc.catalog, "MarkInfo"), "Marked")) === "true",
    fastWebView: /\/Linearized\b/.test(latin1(bytes.subarray(0, 2048))),
    encrypted: false,
  };
  return { bytes: bytes.length, pageCount: pages.length, info, version, pages, sizes, ...found };
}
const describe = (pick) => async (args) => json(pick(await describePdf(filesOf(args)[0])));

/** tool id -> ({ files, text }, options) => result */
export const PDF_TOOLS = {
  "pdf-merge": async (args) => {
    const files = filesOf(args, 2);
    const doc = await PDFDocument.create();
    for (const f of files) {
      const src = await loadPdf(f);
      for (const p of await doc.copyPages(src, src.getPageIndices())) doc.addPage(p);
    }
    return savePdf(doc, `Merged ${files.length} PDFs (${doc.getPageCount()} pages total)`);
  },
  "pdf-interleave": async (args, o) => {
    const [a, b] = await Promise.all(filesOf(args, 2).slice(0, 2).map(loadPdf));
    const doc = await PDFDocument.create();
    const front = await doc.copyPages(a, a.getPageIndices());
    const back = await doc.copyPages(b, o.reverse_back ? b.getPageIndices().reverse() : b.getPageIndices());
    for (let i = 0; i < Math.max(front.length, back.length); i++) for (const p of [front[i], back[i]]) if (p) doc.addPage(p);
    return savePdf(doc, `Interleaved ${front.length} + ${back.length} pages`);
  },
  "pdf-split": async (args, o) => {
    if (o.every === undefined) return extractPages(args, o);
    const file = filesOf(args)[0];
    const src = await loadPdf(file);
    const total = src.getPageCount();
    const n = whole(o.every, "every", 1, total);
    const parts = {};
    for (let i = 0; i < total; i += n) {
      const part = await pickPages(src, src.getPageIndices().slice(i, i + n));
      parts[`${file.name.replace(/\.[^.]*$/, "")}-${String(i / n + 1).padStart(3, "0")}.pdf`] = await part.save();
    }
    return binary(zipSync(parts), "application/zip", `ZIP with ${Object.keys(parts).length} PDFs`);
  },
  "pdf-extract": extractPages,
  "pdf-extract-odd-even": async (args, o) => {
    const which = String(o.which ?? "odd");
    if (which !== "odd" && which !== "even") fail('options.which must be "odd" or "even".');
    const src = await loadPdf(filesOf(args)[0]);
    const keep = src.getPageIndices().filter((i) => i % 2 === (which === "odd" ? 0 : 1));
    if (!keep.length) fail(`This PDF has no ${which} pages.`);
    return savePdf(await pickPages(src, keep), `Kept ${keep.length} ${which} page(s)`);
  },
  "pdf-delete-blank": deletePages,
  "pdf-delete-pages": deletePages,
  "pdf-reverse": reorder((n) => Array.from({ length: n }, (_, i) => n - 1 - i)),
  "pdf-duplicate": reorder((n, o) => {
    const twice = new Set(pageList(o.pages, n));
    return Array.from({ length: n }, (_, i) => (twice.has(i) ? [i, i] : [i])).flat();
  }),
  "pdf-reorder": reorder((n, o) => {
    const order = pageList(o.pages, n);
    if (order.length !== n || new Set(order).size !== n) fail(`List all ${n} pages once each in options.pages, in the new order.`);
    return order;
  }),
  "pdf-rotate": async (args, o) => {
    const angle = Number(o.angle ?? 90);
    if (angle % 90 !== 0 || !angle) fail("options.angle must be 90, 180, 270 or a negative equivalent.");
    const doc = await loadPdf(filesOf(args)[0]);
    const pages = doc.getPages();
    const chosen = o.pages === undefined ? pages.map((_, i) => i) : [...new Set(pageList(o.pages, pages.length))];
    for (const i of chosen) pages[i].setRotation(degrees((((pages[i].getRotation().angle + angle) % 360) + 360) % 360));
    return savePdf(doc, `Rotated ${chosen.length} page(s) by ${angle}°`);
  },
  "pdf-watermark": async (args, o) => {
    const value = String(o.text ?? "CONFIDENTIAL");
    const doc = await loadPdf(filesOf(args)[0]);
    const font = await doc.embedFont(StandardFonts.HelveticaBold);
    checkFont(font, value);
    for (const page of doc.getPages()) {
      const { width, height, place } = asSeen(page);
      const angle = Math.PI / 5;
      const size = Math.min(72, (Math.min(width / Math.cos(angle), height / Math.sin(angle)) * 0.8) / font.widthOfTextAtSize(value, 1));
      const w = font.widthOfTextAtSize(value, size);
      page.drawText(value, { ...place((width - w * Math.cos(angle)) / 2, (height - w * Math.sin(angle)) / 2, 36), size, font, color: rgb(0.85, 0.15, 0.2), opacity: 0.3 });
    }
    return savePdf(doc, `Watermarked ${doc.getPageCount()} page(s) with "${value}"`);
  },
  "pdf-page-numbers": (args, o) => {
    const start = whole(o.start ?? 1, "start", 0, 1e6);
    const at = position(o.position, "bottom-left");
    const format = String(o.format ?? "Page {n} / {total}");
    if (!format.includes("{n}")) fail("options.format must contain {n}.");
    return stamp(args, (n, total) => [{ value: format.replaceAll("{n}", n + start - 1).replaceAll("{total}", total + start - 1), position: at }]);
  },
  "pdf-header-footer": (args, o) => {
    if (!o.header && !o.footer) fail("Set options.header, options.footer or both. They can use {n}, {total}, {date} and {file}.");
    const fill = (s, n, total) => String(s).replaceAll("{n}", n).replaceAll("{total}", total).replaceAll("{date}", today()).replaceAll("{file}", filesOf(args)[0].name);
    return stamp(args, (n, total) => [
      ...(o.header ? [{ value: fill(o.header, n, total), position: "top-center" }] : []),
      ...(o.footer ? [{ value: fill(o.footer, n, total), position: "bottom-center" }] : []),
    ]);
  },
  "pdf-add-date": (args, o) => {
    const value = String(o.date ?? today());
    const at = position(o.position, "top-right");
    return stamp(args, () => [{ value, position: at }]);
  },
  "pdf-bates": (args, o) => {
    const start = whole(o.start ?? 1, "start", 0, 1e12);
    const width = whole(o.digits ?? 6, "digits", 1, 12);
    const at = position(o.position, "bottom-right");
    return stamp(args, (n) => [{ value: `${o.prefix ?? ""}${String(start + n - 1).padStart(width, "0")}${o.suffix ?? ""}`, position: at }]);
  },
  "pdf-inspector": async (args, o) => {
    const edits = ["title", "author", "subject"].filter((k) => o[k] !== undefined);
    if (!edits.length) return describe((d) => ({ pageCount: d.pageCount, bytes: d.bytes, ...d.info }))(args);
    const doc = await loadPdf(filesOf(args)[0]);
    if (o.title !== undefined) doc.setTitle(String(o.title));
    if (o.author !== undefined) doc.setAuthor(String(o.author));
    if (o.subject !== undefined) doc.setSubject(String(o.subject));
    return savePdf(doc, `Updated ${edits.join(", ")}`);
  },
  "pdf-remove-metadata": async (args) => {
    const doc = await loadPdf(filesOf(args)[0]);
    const { context } = doc;
    if (context.trailerInfo.Info instanceof PDFRef) context.delete(context.trailerInfo.Info);
    context.trailerInfo.Info = undefined;
    let removed = 0;
    for (const [, o] of context.enumerateIndirectObjects()) {
      const d = o instanceof PDFRawStream ? o.dict : o instanceof PDFDict ? o : null;
      const ref = d?.get(PDFName.of("Metadata"));
      if (!ref) continue;
      if (ref instanceof PDFRef) context.delete(ref);
      d.delete(PDFName.of("Metadata"));
      removed++;
    }
    return savePdf(doc, `Removed document info and ${removed} XMP metadata block(s). Metadata inside embedded photos is not changed.`);
  },
  "pdf-size-analyzer": describe((d) => {
    const { images, fonts, otherStreams } = d.sizes;
    return { totalBytes: d.bytes, images, fonts, pageContentAndOther: otherStreams, structure: Math.max(0, d.bytes - images - fonts - otherStreams), averagePerPage: Math.round(d.bytes / d.pageCount) };
  }),
  "pdf-structure": describe(({ info, sizes, ...rest }) => rest),
  "pdf-page-counter": describe((d) => {
    const groups = {};
    for (const p of d.pages) groups[`${p.paper} ${p.orientation}`] = (groups[`${p.paper} ${p.orientation}`] ?? 0) + 1;
    return { pageCount: d.pageCount, pageSizes: groups };
  }),
  "pdf-page-dimensions": describe((d) => d.pages),
  "pdf-version": describe((d) => d.version),
  "pdf-fonts": describe((d) => d.fonts),
  "pdf-attachments": describe((d) => d.attachments),
  "pdf-color-space": describe((d) => ({ images: d.images, annotations: d.annotations })),
  "text-to-pdf": (args) => textPdf(args.text ?? "", false),
  "markdown-to-pdf": (args) => textPdf(args.text ?? "", true),
  "images-to-pdf": async (args) => {
    const files = filesOf(args);
    const doc = await PDFDocument.create();
    for (const f of files) {
      const { bytes } = f;
      const png = bytes[0] === 0x89 && bytes[1] === 0x50;
      if (!png && !(bytes[0] === 0xff && bytes[1] === 0xd8)) fail(`${f.name} is not a PNG or JPEG image.`);
      const img = png ? await doc.embedPng(bytes) : await doc.embedJpg(bytes);
      doc.addPage([img.width, img.height]).drawImage(img, { x: 0, y: 0, width: img.width, height: img.height });
    }
    return savePdf(doc, `Created a PDF from ${files.length} image(s)`);
  },
};
