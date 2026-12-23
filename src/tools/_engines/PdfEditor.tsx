import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { PDFDocument } from "pdf-lib";
import { Util, type PDFDocumentProxy } from "pdfjs-dist";
import type { ToolComponentProps } from "@/engines/types";
import { applyEdits, LINE, readForm, type FormField, type FormValue, type Mark, type PagePlan, type Point } from "@/engines/pdf-edit";
import { openPdf, renderPage } from "./forms/pdf.ts";
import { PageCanvas, usePdf, useSizes, useWidth } from "./PdfDesk";
import { BTN_PRIMARY, BTN_SECONDARY, downloadBlob, FileDropZone, INPUT_CLS, PipeBar, SectionCard } from "./ui";

type Tool = "select" | "text" | "replace" | "highlight" | "underline" | "ink" | "note" | "redact";
type Size = { w: number; h: number };
type Snap = { marks: Mark[]; pages: PagePlan[] };
type Word = { text: string; x: number; y: number; w: number; size: number };
const FONT = "Helvetica, Arial, sans-serif";
const TOOLS: [Tool, string, string][] = [
  ["select", "Select", "Click something you added to move, change or delete it."],
  ["text", "Text", "Click where the text should go."],
  ["replace", "Replace text", "Click a line of text. Your new words cover the old ones."],
  ["highlight", "Highlight", "Drag over words, or over any area."],
  ["underline", "Underline", "Drag over words."],
  ["ink", "Draw", "Draw on the page."],
  ["note", "Comment", "Click where the comment belongs."],
  ["redact", "Black out", "Drag over what must be removed. That page is saved as a picture, so nothing stays underneath."],
];
const ANNOTATE: Tool[] = ["select", "highlight", "underline", "ink", "note"];
const START: Partial<Record<Tool, string>> = { highlight: "#ffd60a", underline: "#e5342b", ink: "#1f5eff", note: "#ffd60a", text: "#111111", replace: "#111111" };

const ruler = document.createElement("canvas").getContext("2d")!;
const measure = (text: string, size: number) => {
  ruler.font = `${size}px ${FONT}`;
  return Math.max(size, ...text.split("\n").map((l) => ruler.measureText(l).width)) + 2;
};
const pngOf = (c: HTMLCanvasElement, type = "image/png") =>
  new Promise<Uint8Array>((ok, no) => c.toBlob(async (b) => (b ? ok(new Uint8Array(await b.arrayBuffer())) : no(new Error("The picture could not be made."))), type, 0.92));
async function drawText(text: string, size: number, color: string) {
  const [width, height] = [measure(text, size) + size * 0.2, size * LINE];
  const c = document.createElement("canvas");
  c.width = Math.ceil(width * 4);
  c.height = Math.ceil(height * 4);
  const g = c.getContext("2d")!;
  g.scale(4, 4);
  g.font = `${size}px ${FONT}`;
  g.fillStyle = color;
  g.fillText(text, 0, size * 0.95);
  return { png: await pngOf(c), width, height };
}
const burn = (pdf: Uint8Array, page: number, boxes: Mark[]) =>
  openPdf(new Blob([pdf as BlobPart]), async (doc) => {
    const { c } = await renderPage(doc, page, 2.5);
    const g = c.getContext("2d")!;
    g.fillStyle = "#000";
    for (const b of boxes) {
      const [x, y] = [Math.floor(b.x * c.width), Math.floor(b.y * c.height)];
      g.fillRect(x, y, Math.ceil((b.x + b.w) * c.width) - x, Math.ceil((b.y + b.h) * c.height) - y);
    }
    return pngOf(c, "image/jpeg");
  });

/** Upright lines of text on a page, in points from the top left of the page as it is seen. */
async function readWords(doc: PDFDocumentProxy, n: number, turns: number): Promise<Word[]> {
  const page = await doc.getPage(n);
  const view = page.getViewport({ scale: 1, rotation: (page.rotate + turns * 90) % 360 });
  return (await page.getTextContent()).items.flatMap((i) => {
    if (!("str" in i) || !i.str.trim()) return [];
    const [a, b, c, d, x, y] = Util.transform(view.transform, i.transform) as number[];
    return Math.abs(b) > 0.01 || a <= 0 || d >= 0 ? [] : [{ text: i.str, x, y, w: i.width, size: Math.hypot(c, d) }];
  });
}
/** The lines of words a drag went over, cut to where it began and ended. */
function overWords(words: Word[], a: Point, b: Point) {
  const [x0, x1, y0, y1] = [Math.min(a[0], b[0]), Math.max(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[1], b[1])];
  const lines: { x: number; end: number; y: number; size: number }[] = [];
  for (const w of words) {
    const [top, bottom] = [w.y - w.size, w.y + w.size * 0.25];
    const middle = (top + bottom) / 2;
    const over = (middle >= y0 && middle <= y1) || (y1 - y0 < w.size * 1.5 && (y0 + y1) / 2 >= top && (y0 + y1) / 2 <= bottom);
    const [x, end] = [Math.max(x0, w.x), Math.min(x1, w.x + w.w)];
    if (!over || end - x < 1) continue;
    const line = lines.find((l) => Math.abs(l.y - w.y) < 2 && x - l.end < w.size * 2 && l.x - end < w.size * 2);
    if (line) (line.x = Math.min(line.x, x)), (line.end = Math.max(line.end, end)), (line.size = Math.max(line.size, w.size));
    else lines.push({ x, end, y: w.y, size: w.size });
  }
  return lines;
}

function Thumb({ doc, page, size, on, label, onPick }: { doc: PDFDocumentProxy; page: PagePlan; size: Size; on: boolean; label: string; onPick: () => void }) {
  const ref = useRef<HTMLButtonElement>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const watch = new IntersectionObserver(([e]) => setNear(e.isIntersecting), { rootMargin: "300px" });
    watch.observe(ref.current!);
    return () => watch.disconnect();
  }, []);
  const [w, h] = page.turns % 2 ? [size.h, size.w] : [size.w, size.h];
  const scale = 84 / Math.max(w, h);
  return (
    <button ref={ref} type="button" aria-label={label} aria-current={on || undefined} onClick={onPick} className={"flex h-[92px] w-[92px] items-center justify-center rounded-lg border-2 " + (on ? "border-[var(--ios-blue)]" : "border-transparent")}>
      <span className="block shadow" style={{ width: w * scale, height: h * scale }}>
        {near && <PageCanvas doc={doc} n={page.from + 1} scale={scale} turns={page.turns} />}
      </span>
    </button>
  );
}

function SignaturePad({ onUse, onClose }: { onUse: (c: HTMLCanvasElement) => void; onClose: () => void }) {
  const pad = useRef<HTMLCanvasElement>(null);
  const last = useRef<Point | null>(null);
  const box = useRef([Infinity, Infinity, -Infinity, -Infinity]);
  const [drawn, setDrawn] = useState(false);
  const at = (e: PointerEvent<HTMLCanvasElement>): Point => {
    const r = e.currentTarget.getBoundingClientRect();
    return [((e.clientX - r.left) / r.width) * 1200, ((e.clientY - r.top) / r.height) * 400];
  };
  const line = (from: Point, to: Point) => {
    const g = pad.current!.getContext("2d")!;
    Object.assign(g, { lineWidth: 9, lineCap: "round", strokeStyle: "#14213d" });
    g.beginPath();
    g.moveTo(...from);
    g.lineTo(...to);
    g.stroke();
    const b = box.current;
    box.current = [Math.min(b[0], to[0]), Math.min(b[1], to[1]), Math.max(b[2], to[0]), Math.max(b[3], to[1])];
  };
  return (
    <div role="group" aria-label="Signature" className="mb-3 space-y-2 rounded-xl border border-black/10 p-3 dark:border-white/10">
      <canvas
        ref={pad}
        width={1200}
        height={400}
        aria-label="Draw your signature"
        className="block cursor-crosshair rounded-lg border border-dashed border-black/20 bg-white"
        style={{ touchAction: "none", width: "min(100%, 576px)", height: "auto", aspectRatio: "3 / 1" }}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          last.current = at(e);
          line(last.current, last.current);
          setDrawn(true);
        }}
        onPointerMove={(e) => {
          if (!last.current) return;
          const to = at(e);
          line(last.current, to);
          last.current = to;
        }}
        onPointerUp={() => (last.current = null)}
        onPointerCancel={() => (last.current = null)}
      />
      <div className="flex gap-2">
        <button
          type="button"
          className={BTN_PRIMARY}
          disabled={!drawn}
          onClick={() => {
            const [x0, y0, x1, y1] = box.current;
            const c = document.createElement("canvas");
            c.width = Math.ceil(x1 - x0 + 20);
            c.height = Math.ceil(y1 - y0 + 20);
            c.getContext("2d")!.drawImage(pad.current!, 10 - x0, 10 - y0);
            onUse(c);
          }}
        >
          Place signature
        </button>
        <button
          type="button"
          className={BTN_SECONDARY}
          onClick={() => {
            pad.current!.getContext("2d")!.clearRect(0, 0, 1200, 400);
            box.current = [Infinity, Infinity, -Infinity, -Infinity];
            setDrawn(false);
          }}
        >
          Clear
        </button>
        <button type="button" className={BTN_SECONDARY} onClick={onClose}>Cancel</button>
      </div>
    </div>
  );
}

function Picture({ png }: { png: Uint8Array }) {
  const [url, setUrl] = useState("");
  useEffect(() => {
    const u = URL.createObjectURL(new Blob([png as BlobPart], { type: "image/png" }));
    setUrl(u);
    return () => URL.revokeObjectURL(u);
  }, [png]);
  return url ? <img src={url} alt="" draggable={false} className="pointer-events-none h-full w-full" /> : null;
}

function FormAnswers({ fields, values, onChange }: { fields: FormField[]; values: Record<string, FormValue>; onChange: (name: string, v: FormValue) => void }) {
  return (
    <SectionCard title={`Form (${fields.length})`}>
      <div className="grid grid-cols-1 gap-3 @md:grid-cols-2">
        {fields.map((f) => {
          const v = values[f.name] ?? f.value;
          if (f.kind === "checkbox")
            return (
              <label key={f.name} className="flex items-center gap-2 text-[12.5px]">
                <input type="checkbox" checked={Boolean(v)} onChange={(e) => onChange(f.name, e.target.checked)} /> {f.name}
              </label>
            );
          return (
            <label key={f.name} className="block text-[12px] font-medium text-muted-foreground">
              {f.name}
              {f.kind === "list" ? (
                <select multiple value={v as string[]} onChange={(e) => onChange(f.name, [...e.target.selectedOptions].map((o) => o.value))} className={INPUT_CLS + " mt-1.5"}>
                  {f.options!.map((o) => <option key={o}>{o}</option>)}
                </select>
              ) : f.kind === "choice" ? (
                <select value={String(v)} onChange={(e) => onChange(f.name, e.target.value)} className={INPUT_CLS + " mt-1.5"}>
                  <option value="">Not chosen</option>
                  {f.options!.map((o) => <option key={o}>{o}</option>)}
                </select>
              ) : f.multiline ? (
                <textarea value={String(v)} onChange={(e) => onChange(f.name, e.target.value)} className={INPUT_CLS + " mt-1.5"} />
              ) : (
                <input value={String(v)} autoComplete="off" onChange={(e) => onChange(f.name, e.target.value)} className={INPUT_CLS + " mt-1.5"} />
              )}
            </label>
          );
        })}
      </div>
    </SectionCard>
  );
}

function Bench({ doc, file, bytes, fields, full, onPipe }: { doc: PDFDocumentProxy; file: File; bytes: Uint8Array; fields: FormField[]; full: boolean; onPipe: ToolComponentProps["onPipe"] }) {
  const sizes = useSizes(doc);
  const [host, width] = useWidth<HTMLDivElement>();
  const [past, setPast] = useState<Snap[]>([]);
  const [future, setFuture] = useState<Snap[]>([]);
  const [now, setNow] = useState<Snap>(() => ({ marks: [], pages: Array.from({ length: doc.numPages }, (_, from) => ({ from, turns: 0 })) }));
  const [answers, setAnswers] = useState<Record<string, FormValue>>({});
  const [cur, setCur] = useState(0);
  const [tool, setTool] = useState<Tool>(full ? "text" : "highlight");
  const [colors, setColors] = useState(START);
  const [textSize, setTextSize] = useState(14);
  const [lineSize, setLineSize] = useState(2);
  const [picked, setPicked] = useState<number>();
  const [typing, setTyping] = useState<number>();
  const [signing, setSigning] = useState(false);
  const [live, setLive] = useState<{ a: Point; b: Point; trail: Point[] }>();
  const [moving, setMoving] = useState<{ mark: Mark; from: Point; resize: boolean; next: Mark }>();
  const [words, setWords] = useState<Word[]>([]);
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState<File>();
  const ids = useRef(1);
  const canvas = useRef<HTMLCanvasElement | null>(null);

  const plan = now.pages[Math.min(cur, now.pages.length - 1)];
  const raw = sizes[plan.from];
  const size: Size = raw ? (plan.turns % 2 ? { w: raw.h, h: raw.w } : raw) : { w: 1, h: 1 };
  const scale = raw && width ? Math.min(width, 860) / size.w : 0;
  const change = useCallback((next: Partial<Snap>, step = true) => {
    if (step) setPast((p) => [...p, now]), setFuture([]);
    setNow({ ...now, ...next });
    setSaved(undefined);
  }, [now]);
  const walk = (from: Snap[], setFrom: typeof setPast, setTo: typeof setPast) => {
    const s = from.at(-1);
    if (!s) return;
    setFrom(from.slice(0, -1));
    setTo((t) => [...t, now]);
    setNow(s);
    setPicked(undefined);
    setTyping(undefined);
    setSaved(undefined);
    setCur((c) => Math.min(c, s.pages.length - 1));
  };
  useEffect(() => {
    let gone = false;
    setWords([]);
    readWords(doc, plan.from + 1, plan.turns).then((w) => !gone && setWords(w), () => {});
    return () => {
      gone = true;
    };
  }, [doc, plan.from, plan.turns]);
  // Nothing half-done should follow someone to another page or tool.
  useEffect(() => (setPicked(undefined), setTyping(undefined), setLive(undefined)), [plan.from]);

  const add = (list: Omit<Mark, "id" | "page">[], write = false) => {
    if (!list.length) return;
    const marks = list.map((m) => ({ ...m, id: ids.current++, page: plan.from }));
    change({ marks: [...now.marks, ...marks] });
    setPicked(marks.at(-1)!.id);
    setTyping(write ? marks.at(-1)!.id : undefined);
  };
  const edit = (id: number, part: Partial<Mark>, step = true) =>
    change({
      marks: now.marks.map((m) => {
        if (m.id !== id) return m;
        const next = { ...m, ...part };
        if (next.kind !== "text") return next;
        // A replacement must keep covering the words it replaces.
        next.w = Math.max(measure(next.text ?? "", next.size), coverWidth.current.get(id) ?? 0) / size.w;
        next.h = ((next.text ?? "").split("\n").length * next.size * LINE) / size.h;
        return next;
      }),
    }, step);
  const coverWidth = useRef(new Map<number, number>());
  const remove = (id: number) => (change({ marks: now.marks.filter((m) => m.id !== id) }), setPicked(undefined), setTyping(undefined));
  const finish = () => {
    // Text left empty was a stray click.
    const m = now.marks.find((x) => x.id === typing);
    setTyping(undefined);
    if (m?.kind === "text" && !m.cover && !m.text?.trim()) remove(m.id);
  };
  const color = colors[tool] ?? "#111111";
  const pick = now.marks.find((m) => m.id === picked);

  const at = (e: { clientX: number; clientY: number; currentTarget: Element }): Point => {
    const r = e.currentTarget.closest("[data-sheet]")!.getBoundingClientRect();
    const clamp = (v: number) => Math.max(0, Math.min(1, v));
    return [clamp((e.clientX - r.left) / r.width), clamp((e.clientY - r.top) / r.height)];
  };
  const pt = ([x, y]: Point): Point => [x * size.w, y * size.h];
  const paper = (x: number, y: number) => {
    const c = canvas.current;
    if (!c) return "#ffffff";
    const d = c.getContext("2d")!.getImageData(Math.max(0, Math.min(c.width - 1, Math.round((x / size.w) * c.width))), Math.max(0, Math.min(c.height - 1, Math.round((y / size.h) * c.height))), 1, 1).data;
    return "#" + [d[0], d[1], d[2]].map((v) => v.toString(16).padStart(2, "0")).join("");
  };
  const down = (e: PointerEvent<HTMLDivElement>) => {
    if (busy || e.button || !e.isPrimary) return;
    if (typing !== undefined) return finish();
    const p = at(e);
    const [x, y] = pt(p);
    if (tool === "select") return setPicked(undefined);
    if (tool === "text") {
      e.preventDefault();
      return add([{ kind: "text", x: p[0], y: Math.max(0, p[1] - (textSize * LINE) / 2 / size.h), w: textSize / size.w, h: (textSize * LINE) / size.h, color, size: textSize, text: "" }], true);
    }
    if (tool === "note") {
      e.preventDefault();
      return add([{ kind: "note", x: Math.min(p[0], 1 - 20 / size.w), y: Math.min(p[1], 1 - 20 / size.h), w: 20 / size.w, h: 20 / size.h, color, size: 1, text: "" }], true);
    }
    if (tool === "replace") {
      e.preventDefault();
      const w = words.find((w) => x >= w.x - 2 && x <= w.x + w.w + 2 && y >= w.y - w.size && y <= w.y + w.size * 0.3);
      if (!w) return setStatus(words.length ? "There is no text there. Click a line of text." : "This page has no text to replace. It may be a scan, so use Black out or Text.");
      setStatus("");
      const top = w.y - 0.95 * w.size;
      const wide = Math.max(w.w + 2, measure(w.text, w.size));
      coverWidth.current.set(ids.current, w.w + 2);
      return add([{ kind: "text", x: w.x / size.w, y: top / size.h, w: wide / size.w, h: (w.size * LINE) / size.h, color, size: +w.size.toFixed(2), text: w.text, cover: paper(w.x - 2, top + 1) }], true);
    }
    e.currentTarget.setPointerCapture(e.pointerId);
    setPicked(undefined);
    setLive({ a: p, b: p, trail: [p] });
  };
  const move = (e: PointerEvent<HTMLDivElement>) => {
    if (live) {
      const b = at(e);
      setLive({ ...live, b, trail: tool === "ink" ? [...live.trail, b] : live.trail });
    } else if (moving) {
      const p = at(e);
      const { mark: m, from, resize } = moving;
      const [dx, dy] = [p[0] - from[0], p[1] - from[1]];
      let next: Mark;
      if (resize) {
        const w = Math.max(6 / size.w, Math.min(1 - m.x, m.w + dx));
        next = { ...m, w, h: m.kind === "image" ? (m.h * w) / m.w : Math.max(4 / size.h, Math.min(1 - m.y, m.h + dy)) };
      } else {
        const x = Math.max(0, Math.min(Math.max(0, 1 - m.w), m.x + dx));
        const y = Math.max(0, Math.min(Math.max(0, 1 - m.h), m.y + dy));
        next = { ...m, x, y, strokes: m.strokes?.map((s) => s.map(([u, v]): Point => [u + x - m.x, v + y - m.y])) };
      }
      setMoving({ ...moving, next });
    }
  };
  const up = () => {
    if (moving) {
      if (moving.next !== moving.mark) change({ marks: now.marks.map((m) => (m.id === moving.mark.id ? moving.next : m)) });
      setMoving(undefined);
    }
    if (!live) return;
    const { a, b, trail } = live;
    setLive(undefined);
    if (tool === "ink") {
      const [xs, ys] = [trail.map((p) => p[0]), trail.map((p) => p[1])];
      const [x, y] = [Math.min(...xs), Math.min(...ys)];
      return add([{ kind: "ink", x, y, w: Math.max(...xs) - x, h: Math.max(...ys) - y, color, size: lineSize, strokes: [trail] }]);
    }
    if (tool === "highlight" || tool === "underline") {
      const lines = overWords(words, pt(a), pt(b));
      if (lines.length)
        return add(lines.map((l) => ({ kind: tool, x: l.x / size.w, y: (l.y - l.size) / size.h, w: (l.end - l.x) / size.w, h: (l.size * 1.22) / size.h, color, size: Math.max(1, l.size / 12) })));
    }
    const box = { x: Math.min(a[0], b[0]), y: Math.min(a[1], b[1]), w: Math.abs(a[0] - b[0]), h: Math.abs(a[1] - b[1]) };
    if (box.w * size.w < 3 || box.h * size.h < (tool === "underline" ? 0 : 3)) return;
    if (tool === "highlight" || tool === "underline" || tool === "redact") add([{ kind: tool, ...box, color: tool === "redact" ? "#000000" : color, size: 1.5 }]);
  };
  const place = async (c: HTMLCanvasElement, part: number) => {
    const w = Math.min(size.w * part, c.width);
    const h = Math.min((w * c.height) / c.width, size.h * 0.8);
    const real = (h * c.width) / c.height;
    add([{ kind: "image", x: 0.5 - real / size.w / 2, y: 0.5 - h / size.h / 2, w: real / size.w, h: h / size.h, color: "#000000", size: 1, png: await pngOf(c) }]);
    setTool("select");
  };
  const picture = async (f?: File) => {
    if (!f) return;
    try {
      const b = await createImageBitmap(f);
      const k = Math.min(1, 2400 / Math.max(b.width, b.height));
      const c = document.createElement("canvas");
      c.width = Math.max(1, Math.round(b.width * k));
      c.height = Math.max(1, Math.round(b.height * k));
      c.getContext("2d")!.drawImage(b, 0, 0, c.width, c.height);
      await place(c, 0.4);
    } catch {
      setStatus("That picture could not be read.");
    }
  };
  const turn = () => {
    const [w, h] = [size.w, size.h];
    change({
      pages: now.pages.map((p) => (p === plan ? { ...p, turns: (p.turns + 1) % 4 } : p)),
      marks: now.marks.map((m) => {
        if (m.page !== plan.from) return m;
        if (m.kind === "text" || m.kind === "image" || m.kind === "note") {
          // These stay upright, with their middle over the same spot.
          const [nw, nh] = [(m.w * w) / h, (m.h * h) / w];
          return { ...m, x: 1 - (m.y + m.h / 2) - nw / 2, y: m.x + m.w / 2 - nh / 2, w: nw, h: nh };
        }
        return { ...m, x: 1 - m.y - m.h, y: m.x, w: m.h, h: m.w, strokes: m.strokes?.map((s) => s.map(([u, v]): Point => [1 - v, u])) };
      }),
    });
  };
  const shift = (d: number) => {
    const pages = [...now.pages];
    const i = pages.indexOf(plan);
    [pages[i], pages[i + d]] = [pages[i + d], pages[i]];
    change({ pages });
    setCur(i + d);
  };
  const drop = () => {
    change({ pages: now.pages.filter((p) => p !== plan), marks: now.marks.filter((m) => m.page !== plan.from) });
    setCur((c) => Math.max(0, Math.min(c, now.pages.length - 2)));
  };
  const make = async () => {
    setBusy(true);
    setStatus("Saving…");
    try {
      const marks = now.marks.filter((m) => m.kind !== "text" || m.cover || m.text?.trim());
      const out = await applyEdits(bytes, { marks, pages: now.pages, form: answers }, { drawText, burn });
      const f = new File([out as BlobPart], `${file.name.replace(/\.pdf$/i, "")}-${full ? "edited" : "annotated"}.pdf`, { type: "application/pdf" });
      setSaved(f);
      downloadBlob(f, f.name);
      setStatus(`Saved ${f.name}.`);
    } catch (e) {
      setStatus((e as Error).message);
    } finally {
      setBusy(false);
    }
  };
  const keys = (e: KeyboardEvent) => {
    if ((e.target as Element).matches("input,textarea,select")) return;
    const k = e.key.toLowerCase();
    if ((e.ctrlKey || e.metaKey) && (k === "z" || k === "y")) {
      e.preventDefault();
      return k === "y" || e.shiftKey ? walk(future, setFuture, setPast) : walk(past, setPast, setFuture);
    }
    if (!pick) return;
    if (k === "delete" || k === "backspace") e.preventDefault(), remove(pick.id);
    else if (k === "enter" && (pick.kind === "text" || pick.kind === "note")) e.preventDefault(), setTyping(pick.id);
    else if (k.startsWith("arrow")) {
      e.preventDefault();
      const d = e.shiftKey ? 10 : 1;
      const [dx, dy] = [(k === "arrowleft" ? -d : k === "arrowright" ? d : 0) / size.w, (k === "arrowup" ? -d : k === "arrowdown" ? d : 0) / size.h];
      edit(pick.id, { x: pick.x + dx, y: pick.y + dy, strokes: pick.strokes?.map((s) => s.map(([u, v]): Point => [u + dx, v + dy])) });
    }
  };

  const css = (m: { x: number; y: number; w: number; h: number }) => ({ left: `${m.x * 100}%`, top: `${m.y * 100}%`, width: `${m.w * 100}%`, height: `${m.h * 100}%` });
  const path = (s: Point[]) => s.map(([x, y], i) => `${i ? "L" : "M"}${x * size.w} ${y * size.h}`).join("") + (s.length === 1 ? "l0 0" : "");
  const shown = now.marks.filter((m) => m.page === plan.from).map((m) => (moving?.mark.id === m.id ? moving.next : m));
  const face = (m: Mark): ReactNode => {
    if (m.kind === "highlight") return <div className="h-full w-full mix-blend-multiply" style={{ background: m.color }} />;
    if (m.kind === "underline") return <div className="h-full w-full" style={{ borderBottom: `${m.size * scale}px solid ${m.color}` }} />;
    if (m.kind === "redact") return <div className="h-full w-full bg-black" />;
    if (m.kind === "image" && m.png) return <Picture png={m.png} />;
    if (m.kind === "note") return <div aria-hidden className="flex h-full w-full items-center justify-center rounded-sm border border-black/60 text-[11px] leading-none text-black" style={{ background: m.color }}>≡</div>;
    if (m.kind === "text")
      return (
        <textarea
          aria-label="Text on the page"
          readOnly={typing !== m.id}
          tabIndex={typing === m.id ? 0 : -1}
          ref={(el) => void (el && typing === m.id && document.activeElement !== el && el.focus())}
          value={m.text}
          wrap="off"
          onChange={(e) => edit(m.id, { text: e.target.value }, false)}
          onKeyDown={(e) => e.key === "Escape" && finish()}
          className="block resize-none overflow-hidden rounded-none border-0 p-0 outline-none"
          style={{ width: "100%", height: "100%", minHeight: 0, padding: 0, whiteSpace: "pre", font: `${m.size * scale}px/${LINE} ${FONT}`, color: m.color, background: m.cover ?? "transparent", pointerEvents: typing === m.id ? "auto" : "none", minWidth: typing === m.id ? 24 : undefined }}
        />
      );
    return null;
  };
  const styled = pick ? pick.kind : tool;
  const sizer = styled === "text" || (!pick && tool === "text");
  const liner = styled === "ink";
  const index = now.pages.indexOf(plan);
  const dirty = now.marks.length > 0 || past.length > 0 || Object.keys(answers).length > 0;
  return (
    <div className="space-y-4" onKeyDown={keys}>
      <SectionCard
        title={file.name}
        right={
          <div className="flex gap-2">
            <button type="button" className={BTN_SECONDARY} disabled={!past.length} onClick={() => walk(past, setPast, setFuture)}>Undo</button>
            <button type="button" className={BTN_SECONDARY} disabled={!future.length} onClick={() => walk(future, setFuture, setPast)}>Redo</button>
            <button type="button" className={BTN_PRIMARY} disabled={busy || !dirty} onClick={make}>{busy ? "Saving…" : "Save PDF"}</button>
          </div>
        }
      >
        <div role="toolbar" aria-label="Tools" className="mb-2 flex flex-wrap items-center gap-1.5">
          {TOOLS.filter(([t]) => full || ANNOTATE.includes(t)).map(([t, label]) => (
            <button key={t} type="button" aria-pressed={tool === t} onClick={() => (finish(), setTool(t), setPicked(undefined), setStatus(""))} className={tool === t ? BTN_PRIMARY : BTN_SECONDARY}>{label}</button>
          ))}
          {full && (
            <>
              <label className={BTN_SECONDARY + " cursor-pointer"}>
                Picture
                <input type="file" accept="image/*" className="sr-only" onChange={(e) => (void picture(e.target.files?.[0]), (e.target.value = ""))} />
              </label>
              <button type="button" className={BTN_SECONDARY} aria-expanded={signing} onClick={() => setSigning(!signing)}>Signature</button>
            </>
          )}
        </div>
        <div className="mb-3 flex min-h-9 flex-wrap items-center gap-3 text-[12px]">
          {!["select", "redact", "image"].includes(styled) && (
            <label className="flex items-center gap-1.5">
              Colour
              <input type="color" value={pick?.color ?? color} onChange={(e) => (pick ? edit(pick.id, { color: e.target.value }) : setColors({ ...colors, [tool]: e.target.value }))} className="h-7 w-9 cursor-pointer" />
            </label>
          )}
          {sizer && (
            <label className="flex items-center gap-1.5">
              Size
              <input type="number" min={4} max={200} value={pick?.size ?? textSize} onChange={(e) => {
                const v = Math.min(200, Math.max(4, +e.target.value || 4));
                pick ? edit(pick.id, { size: v }) : setTextSize(v);
              }} className={INPUT_CLS + " !w-20"} />
            </label>
          )}
          {liner && (
            <label className="flex items-center gap-1.5">
              Thickness
              <input type="range" min={0.5} max={12} step={0.5} value={pick?.size ?? lineSize} onChange={(e) => (pick ? edit(pick.id, { size: +e.target.value }) : setLineSize(+e.target.value))} />
            </label>
          )}
          {pick && <button type="button" className={BTN_SECONDARY} onClick={() => remove(pick.id)}>Delete</button>}
          <span role="status" className="text-secondary">{status || TOOLS.find(([t]) => t === tool)![2]}</span>
        </div>
        {signing && <SignaturePad onClose={() => setSigning(false)} onUse={(c) => (setSigning(false), void place(c, 0.3))} />}
        <div className="flex gap-3">
          <nav aria-label="Pages" className="max-h-[80vh] w-[104px] shrink-0 overflow-y-auto">
            {sizes.length > 0 && now.pages.map((p, i) => (
              <div key={p.from} className="mb-1 text-center text-[10.5px] text-secondary">
                <Thumb doc={doc} page={p} size={sizes[p.from]} on={p === plan} label={`Page ${i + 1}`} onPick={() => setCur(i)} />
                {i + 1}
              </div>
            ))}
          </nav>
          <div className="min-w-0 flex-1">
            <div className="mb-2 flex flex-wrap items-center gap-1.5 text-[12px]">
              <span className="mr-1 tabular-nums">Page {index + 1} of {now.pages.length}</span>
              {full && (
                <>
                  <button type="button" className={BTN_SECONDARY} disabled={!index} onClick={() => shift(-1)}>Move up</button>
                  <button type="button" className={BTN_SECONDARY} disabled={index === now.pages.length - 1} onClick={() => shift(1)}>Move down</button>
                  <button type="button" className={BTN_SECONDARY} onClick={turn}>Rotate</button>
                  <button type="button" className={BTN_SECONDARY} disabled={now.pages.length === 1} onClick={drop}>Delete page</button>
                </>
              )}
            </div>
            <div ref={host} className="max-h-[78vh] overflow-y-auto">
              {scale > 0 && (
                <div
                  data-sheet
                  tabIndex={0}
                  aria-label={`Page ${index + 1}, editing area`}
                  className="relative mx-auto select-none overflow-hidden bg-white shadow-md outline-none"
                  style={{ width: size.w * scale, height: size.h * scale, touchAction: tool === "select" ? "auto" : "none", cursor: { select: "default", text: "text", replace: "text", note: "copy" }[tool as string] ?? "crosshair" }}
                  // Without this the page takes the keyboard back from text that was just added.
                  onMouseDown={(e) => !(e.target as Element).matches("textarea") && (e.preventDefault(), tool === "select" && e.currentTarget.focus({ preventScroll: true }))}
                  onPointerDown={down}
                  onPointerMove={move}
                  onPointerUp={up}
                  onPointerCancel={() => (setLive(undefined), setMoving(undefined))}
                >
                  <PageCanvas doc={doc} n={plan.from + 1} scale={scale} turns={plan.turns} onDrawn={(c) => (canvas.current = c)} />
                  <svg viewBox={`0 0 ${size.w} ${size.h}`} className="pointer-events-none absolute inset-0 h-full w-full" fill="none" strokeLinecap="round" strokeLinejoin="round">
                    {shown.filter((m) => m.kind === "ink").map((m) => m.strokes!.map((s, i) => <path key={m.id + "-" + i} d={path(s)} stroke={m.color} strokeWidth={m.size} />))}
                    {live && tool === "ink" && <path d={path(live.trail)} stroke={color} strokeWidth={lineSize} />}
                  </svg>
                  {shown.map((m) => {
                    const free = tool === "select" || m.id === picked;
                    return (
                      <div
                        key={m.id}
                        data-mark={m.kind}
                        className={"absolute " + (m.id === picked ? "outline outline-2 outline-offset-2 outline-[var(--ios-blue)]" : "") + (m.kind === "highlight" ? " mix-blend-multiply" : "")}
                        style={{ ...css(m), pointerEvents: free ? "auto" : "none", cursor: "move", touchAction: "none" }}
                        onPointerDown={(e) => {
                          if (typing === m.id) return e.stopPropagation();
                          if (e.button || busy) return;
                          e.stopPropagation();
                          e.currentTarget.closest<HTMLElement>("[data-sheet]")!.focus({ preventScroll: true });
                          e.preventDefault();
                          if (typing !== undefined) finish();
                          setPicked(m.id);
                          e.currentTarget.closest("[data-sheet]")!.setPointerCapture(e.pointerId);
                          setMoving({ mark: m, from: at(e), resize: (e.target as Element).hasAttribute("data-resize"), next: m });
                        }}
                        onDoubleClick={() => m.kind === "text" && setTyping(m.id)}
                      >
                        {face(m)}
                        {m.id === picked && typing !== m.id && ["image", "redact", "highlight", "underline"].includes(m.kind) && <span data-resize className="absolute -bottom-2 -right-2 h-4 w-4 cursor-nwse-resize rounded-full border-2 border-white bg-[var(--ios-blue)]" />}
                      </div>
                    );
                  })}
                  {pick?.kind === "note" && !moving && (
                    <div className="absolute z-10 w-60 rounded-lg border border-black/15 bg-white p-2 shadow-lg" style={{ left: Math.min(pick.x * size.w * scale, size.w * scale - 248), top: pick.y * size.h * scale + (pick.y > 0.8 ? -118 : 20 * scale + 6) }} onPointerDown={(e) => e.stopPropagation()}>
                      <textarea aria-label="Comment text" placeholder="Write a comment" ref={(el) => void (el && typing === pick.id && (el.focus(), setTyping(undefined)))} value={pick.text} onChange={(e) => edit(pick.id, { text: e.target.value }, false)} onKeyDown={(e) => e.key === "Escape" && setPicked(undefined)} className="block w-full resize-none border-0 bg-transparent p-0 text-[13px] text-black outline-none" style={{ height: 92, minHeight: 0, padding: 8 }} />
                    </div>
                  )}
                  {live && tool !== "ink" && <div className="pointer-events-none absolute" style={{ ...css({ x: Math.min(live.a[0], live.b[0]), y: Math.min(live.a[1], live.b[1]), w: Math.abs(live.a[0] - live.b[0]), h: Math.abs(live.a[1] - live.b[1]) }), background: tool === "redact" ? "#000c" : color + "55", outline: "1px solid #0006" }} />}
                </div>
              )}
            </div>
          </div>
        </div>
      </SectionCard>
      {full && fields.length > 0 && <FormAnswers fields={fields} values={answers} onChange={(name, v) => (setAnswers((a) => ({ ...a, [name]: v })), setSaved(undefined))} />}
      {saved && <PipeBar targets={[{ id: "pdf-compress", label: "Compress" }, { id: "pdf-protect", label: "Protect" }, { id: "pdf-merge", label: "Merge PDFs" }]} onPipe={onPipe} getPayload={() => ({ files: [saved] })} />}
    </div>
  );
}

export function PdfEditor({ meta, initialData, onPipe }: ToolComponentProps) {
  const [file, setFile] = useState<File | undefined>(initialData?.files?.[0]);
  const [ready, setReady] = useState<{ file: File; bytes: Uint8Array; fields: FormField[] }>();
  const [problem, setProblem] = useState<{ text: string; locked: boolean }>();
  useEffect(() => {
    setReady(undefined);
    setProblem(undefined);
    if (!file) return;
    let gone = false;
    void (async () => {
      try {
        const bytes = new Uint8Array(await file.arrayBuffer());
        const doc = await PDFDocument.load(bytes, { updateMetadata: false });
        if (!gone) setReady({ file, bytes, fields: readForm(doc) });
      } catch (e) {
        const locked = /encrypted/i.test((e as Error).message);
        if (!gone) setProblem({ locked, text: locked ? "This PDF is locked or restricted. Unlock it first, then edit it." : "This file could not be read as a PDF." });
      }
    })();
    return () => {
      gone = true;
    };
  }, [file]);
  const { doc, error } = usePdf(ready?.file);
  const open = useMemo(() => (doc && ready ? { doc, ...ready } : undefined), [doc, ready]);
  if (!file) return <FileDropZone accept=".pdf,application/pdf" label="Choose or drop a PDF" hint={meta.hint} onFiles={([f]) => setFile(f)} />;
  return (
    <div className="min-w-0 space-y-3">
      <div className="flex justify-end"><button type="button" className={BTN_SECONDARY} onClick={() => setFile(undefined)}>Open another</button></div>
      {problem || error ? (
        <div role="alert" className="space-y-3">
          <p className="text-[var(--ios-red)]">{problem?.text ?? error}</p>
          {problem?.locked && <button type="button" className={BTN_PRIMARY} onClick={() => onPipe("pdf-unlock", { files: [file] })}>Go to Unlock PDF</button>}
        </div>
      ) : open ? (
        <Bench key={open.doc.fingerprints[0]} {...open} full={meta.id === "pdf-editor"} onPipe={onPipe} />
      ) : (
        <p role="status" className="text-[13px] text-secondary">Opening…</p>
      )}
    </div>
  );
}
