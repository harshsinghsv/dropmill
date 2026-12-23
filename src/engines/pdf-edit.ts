// Writes what someone drew on a PDF into the file. Positions are fractions of the page as it is seen,
// from its top left corner, so they work at any zoom and on pages that are stored turned.
import { decodePDFRawStream, degrees, PDFArray, PDFCheckBox, PDFDict, PDFDocument, PDFDropdown, PDFName, PDFOptionList, PDFRadioGroup, PDFRawStream, PDFStream, PDFString, PDFHexString, PDFTextField, rgb, StandardFonts, type PDFPage } from "pdf-lib";

export type Point = [number, number];
export interface Mark {
  id: number;
  page: number;
  kind: "text" | "image" | "highlight" | "underline" | "ink" | "note" | "redact";
  x: number;
  y: number;
  w: number;
  h: number;
  color: string;
  /** Text size or line width, in points. */
  size: number;
  text?: string;
  /** Paint this colour behind the text first, to replace what was there. */
  cover?: string;
  strokes?: Point[][];
  png?: Uint8Array;
}
export type FormValue = string | boolean | string[];
export interface FormField {
  name: string;
  kind: "text" | "checkbox" | "choice" | "list";
  value: FormValue;
  options?: string[];
  multiline?: boolean;
}
export interface PagePlan {
  /** Zero-based page of the original file. */
  from: number;
  /** Extra clockwise quarter turns. */
  turns: number;
}
export interface Edits {
  marks: Mark[];
  form?: Record<string, FormValue>;
  pages?: PagePlan[];
}
/** Draws text the built-in PDF font does not have, such as Hindi. Returns a PNG the size of the text. */
export type DrawText = (text: string, size: number, color: string) => Promise<{ png: Uint8Array; width: number; height: number }>;

/** Turns one finished page (counted from 1) into a JPEG with these boxes painted solid. */
export type Burn = (pdf: Uint8Array, page: number, boxes: Mark[]) => Promise<Uint8Array>;

export const LINE = 1.25;
const hex = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16) / 255) as [number, number, number];
const n = (v: number) => +v.toFixed(3);

function seen(page: PDFPage) {
  const { x, y, width: w, height: h } = page.getCropBox();
  const turn = ((page.getRotation().angle % 360) + 360) % 360;
  const width = turn % 180 ? h : w;
  const height = turn % 180 ? w : h;
  // a and b are points from the left and from the top of the page as it is seen.
  const at = (a: number, b: number): Point => {
    const p = { 90: [b, a], 180: [w - a, b], 270: [w - b, h - a] }[turn] ?? [a, h - b];
    return [x + p[0], y + p[1]];
  };
  return { width, height, turn, at };
}

export function readForm(doc: PDFDocument): FormField[] {
  return doc.getForm().getFields().flatMap((f): FormField[] => {
    if (f.isReadOnly()) return [];
    const name = f.getName();
    if (f instanceof PDFTextField) return [{ name, kind: "text", value: f.getText() ?? "", multiline: f.isMultiline() }];
    if (f instanceof PDFCheckBox) return [{ name, kind: "checkbox", value: f.isChecked() }];
    if (f instanceof PDFDropdown) return [{ name, kind: "choice", value: f.getSelected()[0] ?? "", options: f.getOptions() }];
    if (f instanceof PDFRadioGroup) return [{ name, kind: "choice", value: f.getSelected() ?? "", options: f.getOptions() }];
    if (f instanceof PDFOptionList) return [{ name, kind: "list", value: f.getSelected(), options: f.getOptions() }];
    return [];
  });
}
function fillForm(doc: PDFDocument, values: Record<string, FormValue>) {
  const form = doc.getForm();
  for (const [name, value] of Object.entries(values)) {
    const f = form.getField(name);
    if (f instanceof PDFTextField) {
      const max = f.getMaxLength();
      if (max !== undefined && String(value).length > max) throw new Error(`“${name}” can hold ${max} characters.`);
      f.setText(String(value));
    } else if (f instanceof PDFCheckBox) value ? f.check() : f.uncheck();
    else if (f instanceof PDFDropdown || f instanceof PDFRadioGroup) value ? f.select(String(value)) : f.clear();
    else if (f instanceof PDFOptionList) Array.isArray(value) && value.length ? f.select(value) : f.clear();
  }
  try {
    form.updateFieldAppearances();
  } catch {
    throw new Error("A form answer has characters the built-in PDF font cannot print. Use Add text for those instead.");
  }
}

/** Comments other PDF apps can select, move and delete, each with its own drawing so every reader shows it the same. */
function annotate(doc: PDFDocument, page: PDFPage, m: Mark) {
  const { width, height, at } = seen(page);
  const pt = (u: number, v: number) => at(u * width, v * height);
  const c = hex(m.color);
  const cs = c.map(n).join(" ");
  const extra: Record<string, unknown> = {};
  let points: Point[] = [pt(m.x, m.y), pt(m.x + m.w, m.y), pt(m.x, m.y + m.h), pt(m.x + m.w, m.y + m.h)];
  let draw: string;
  let pad = 0;
  let multiply = false;
  if (m.kind === "highlight" || m.kind === "underline") {
    extra.QuadPoints = points.flat().map(n);
    if (m.kind === "highlight") {
      const [a, b, d, e] = points;
      multiply = true;
      draw = `${cs} rg ${a.map(n).join(" ")} m ${b.map(n).join(" ")} l ${e.map(n).join(" ")} l ${d.map(n).join(" ")} l f`;
    } else {
      pad = m.size;
      draw = `${cs} RG ${n(m.size)} w ${points[2].map(n).join(" ")} m ${points[3].map(n).join(" ")} l S`;
    }
  } else if (m.kind === "ink") {
    const strokes = (m.strokes ?? []).map((s) => s.map(([u, v]) => pt(u, v)));
    points = strokes.flat();
    pad = m.size;
    extra.InkList = strokes.map((s) => s.flat().map(n));
    extra.BS = { W: m.size };
    draw = `${cs} RG ${n(m.size)} w 1 J 1 j ` + strokes.map((s) => s.map((p, i) => `${p.map(n).join(" ")} ${i ? "l" : "m"}`).join(" ") + (s.length === 1 ? ` ${s[0].map(n).join(" ")} l` : "") + " S").join(" ");
  } else {
    // The note's own rectangle is always 20 points, whatever the zoom was when it was placed.
    points = [at(m.x * width, m.y * height), at(m.x * width + 20, m.y * height + 20)];
    const x = Math.min(points[0][0], points[1][0]);
    const y = Math.max(points[0][1], points[1][1]);
    extra.Name = PDFName.of("Comment");
    draw = `${cs} rg 0.2 0.2 0.2 RG 1 w ${n(x + 1)} ${n(y - 19)} 18 18 re B 0.2 0.2 0.2 RG ${[6, 10, 14].map((d) => `${n(x + 5)} ${n(y - d)} m ${n(x + 15)} ${n(y - d)} l`).join(" ")} S`;
  }
  const xs = points.map((p) => p[0]);
  const ys = points.map((p) => p[1]);
  const box = [Math.min(...xs) - pad, Math.min(...ys) - pad, Math.max(...xs) + pad, Math.max(...ys) + pad].map(n);
  const { context } = doc;
  const look = context.register(
    context.stream((multiply ? "/G gs " : "") + draw, { Type: "XObject", Subtype: "Form", BBox: box, Resources: multiply ? { ExtGState: { G: { BM: "Multiply" } } } : {}, Group: { S: "Transparency" } }),
  );
  const names = { highlight: "Highlight", underline: "Underline", ink: "Ink", note: "Text" } as Record<string, string>;
  const annot = context.obj({ Type: "Annot", Subtype: names[m.kind], Rect: box, C: c.map(n), F: 4, AP: { N: look }, ...(extra as Record<string, never>) });
  annot.set(PDFName.of("Contents"), PDFHexString.fromText(m.text ?? ""));
  annot.set(PDFName.of("T"), PDFString.of("Dropmill"));
  annot.set(PDFName.of("NM"), PDFString.of(`dropmill-${m.page}-${m.id}`));
  page.node.addAnnot(context.register(annot));
}

export async function applyEdits(bytes: Uint8Array, edits: Edits, help: { drawText?: DrawText; burn?: Burn } = {}): Promise<Uint8Array> {
  let doc: PDFDocument;
  try {
    doc = await PDFDocument.load(bytes, { updateMetadata: false });
  } catch (e) {
    throw new Error(/encrypted/i.test((e as Error).message) ? "This PDF is locked. Use Unlock PDF first." : "This file could not be read as a PDF.");
  }
  const hidden = edits.marks.filter((m) => m.kind === "redact");
  if (edits.form && Object.keys(edits.form).length) fillForm(doc, edits.form);
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const all = doc.getPages();
  const plan = edits.pages ?? all.map((_, from) => ({ from, turns: 0 }));
  if (!plan.length) throw new Error("Keep at least one page.");
  // Pages are turned first: marks were placed on the page as it looks after turning.
  for (const p of plan) if (p.turns % 4) all[p.from].setRotation(degrees((((all[p.from].getRotation().angle + p.turns * 90) % 360) + 360) % 360));
  for (const m of edits.marks) {
    const page = all[m.page];
    if (!page) continue;
    const { width, height, turn, at } = seen(page);
    if (m.kind === "image" && m.png) {
      const [x, y] = at(m.x * width, (m.y + m.h) * height);
      page.drawImage(await doc.embedPng(m.png), { x, y, width: m.w * width, height: m.h * height, rotate: degrees(turn) });
    } else if (m.kind === "text") {
      if (m.cover) {
        const [x, y] = at(m.x * width, (m.y + m.h) * height);
        page.drawRectangle({ x, y, width: m.w * width, height: m.h * height, rotate: degrees(turn), color: rgb(...hex(m.cover)) });
      }
      const lines = (m.text ?? "").split("\n");
      for (const [i, line] of lines.entries()) {
        if (!line.trim()) continue;
        const top = m.y * height + i * m.size * LINE;
        let plain = true;
        try {
          font.encodeText(line);
        } catch {
          plain = false;
        }
        if (plain) {
          const [x, y] = at(m.x * width, top + m.size * 0.95);
          page.drawText(line, { x, y, size: m.size, font, color: rgb(...hex(m.color)), rotate: degrees(turn) });
        } else {
          if (!help.drawText) throw new Error("This text has characters the built-in PDF font cannot print.");
          const art = await help.drawText(line, m.size, m.color);
          const [x, y] = at(m.x * width, top + art.height);
          page.drawImage(await doc.embedPng(art.png), { x, y, width: art.width, height: art.height, rotate: degrees(turn) });
        }
      }
    } else if (m.kind !== "redact" && m.kind !== "image") annotate(doc, page, m);
  }
  const same = plan.length === all.length && plan.every((p, i) => p.from === i);
  if (same && !hidden.length) return doc.save();
  // Moving, deleting or blacking out makes a new file from the kept pages, so what was removed is really gone.
  if (doc.getForm().getFields().length) doc.getForm().flatten();
  const burned = new Map<number, Uint8Array>();
  if (hidden.length) {
    if (!help.burn) throw new Error("Blackouts need a page renderer.");
    const drawn = await doc.save();
    for (const from of new Set(hidden.map((m) => m.page)))
      if (plan.some((p) => p.from === from)) burned.set(from, await help.burn(drawn, from + 1, hidden.filter((m) => m.page === from)));
  }
  const next = await PDFDocument.create();
  const keep = plan.map((p) => p.from).filter((n) => !burned.has(n));
  for (const n of keep) detach(all[n]);
  const copies = await next.copyPages(doc, keep);
  for (const { from } of plan) {
    const picture = burned.get(from);
    if (picture) {
      const { width, height } = seen(all[from]);
      next.addPage([width, height]).drawImage(await next.embedJpg(picture), { x: 0, y: 0, width, height });
    } else next.addPage(copies[keep.indexOf(from)]);
  }
  const title = doc.getTitle();
  if (title) next.setTitle(title);
  return next.save();
}

/** Cut everything that ties a page to the rest of its file, or copying it would bring removed pages along. */
function detach(page: PDFPage) {
  const { node } = page;
  const { context } = node;
  const list = node.Annots();
  if (list instanceof PDFArray)
    for (let i = list.size() - 1; i >= 0; i--) {
      const a = list.lookupMaybe(i, PDFDict);
      const action = a?.lookupMaybe(PDFName.of("A"), PDFDict);
      const web = action?.get(PDFName.of("S")) === PDFName.of("URI");
      if (!a || a.has(PDFName.of("Dest")) || (action && !web)) list.remove(i);
      else {
        action?.delete(PDFName.of("Next"));
        for (const key of ["P", "Parent", "AA", "StructParent"]) a.delete(PDFName.of(key));
      }
    }
  for (const key of ["B", "AA", "StructParents"]) node.delete(PDFName.of(key));
  // Pages often share one list of pictures. Keep only the ones this page draws.
  const shared = node.Resources();
  const pictures = shared?.lookupMaybe(PDFName.of("XObject"), PDFDict);
  if (!shared || !pictures) return;
  const contents = node.Contents();
  const streams = contents instanceof PDFArray ? contents.asArray().map((r) => context.lookup(r)) : [contents];
  let code = "";
  for (const s of streams) {
    if (s instanceof PDFRawStream) code += new TextDecoder("latin1").decode(decodePDFRawStream(s).decode()) + "\n";
    else if (s instanceof PDFStream) code += new TextDecoder("latin1").decode((s as unknown as { getUnencodedContents(): Uint8Array }).getUnencodedContents()) + "\n";
  }
  const plain = (name: string) => name.replace(/#([0-9a-f]{2})/gi, (_, h) => String.fromCharCode(parseInt(h, 16)));
  const used = new Set([...code.matchAll(/\/([^\s/<>[\](){}%]+)\s+Do\b/g)].map((m) => plain(m[1])));
  const kept = context.obj({});
  for (const [name, ref] of pictures.entries()) if (used.has(plain(name.asString().slice(1)))) kept.set(name, ref);
  const own = shared.clone(context);
  own.set(PDFName.of("XObject"), kept);
  node.set(PDFName.of("Resources"), own);
}
