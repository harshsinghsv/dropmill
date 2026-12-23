import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { getDocument, GlobalWorkerOptions, TextLayer, type PDFDocumentProxy } from "pdfjs-dist";
import type { ToolComponentProps } from "@/engines/types";
import { BTN_PRIMARY, BTN_SECONDARY, downloadBlob, FileDropZone, INPUT_CLS, SectionCard } from "./ui";

GlobalWorkerOptions.workerSrc = new URL("pdfjs-dist/build/pdf.worker.min.mjs", import.meta.url).toString();

// ---------- Opening ----------
export function usePdf(file?: File) {
  const [doc, setDoc] = useState<PDFDocumentProxy>();
  const [error, setError] = useState("");
  const [ask, setAsk] = useState<{ wrong: boolean; reply: (password: string) => void }>();
  useEffect(() => {
    setDoc(undefined);
    setError("");
    setAsk(undefined);
    if (!file) return;
    let gone = false;
    let task: ReturnType<typeof getDocument> | undefined;
    file
      .arrayBuffer()
      .then(async (data) => {
        if (gone) return;
        task = getDocument({ data });
        task.onPassword = (reply: (password: string) => void, reason: number) => !gone && setAsk({ wrong: reason === 2, reply });
        const d = await task.promise;
        if (!gone) setAsk(undefined), setDoc(d);
      })
      .catch((e) => !gone && setError(e?.name === "InvalidPDFException" ? "This file could not be read as a PDF." : e.message));
    return () => {
      gone = true;
      void task?.destroy();
    };
  }, [file]);
  return { doc, error, ask };
}
export function Password({ ask }: { ask: NonNullable<ReturnType<typeof usePdf>["ask"]> }) {
  const [value, setValue] = useState("");
  return (
    <form className="mx-auto flex max-w-sm flex-col gap-3 py-10" onSubmit={(e) => (e.preventDefault(), ask.reply(value))}>
      <label className="text-[13px] font-medium">
        This PDF needs a password
        <input autoFocus type="password" autoComplete="off" value={value} onChange={(e) => setValue(e.target.value)} className={INPUT_CLS + " mt-2"} />
      </label>
      {ask.wrong && <p role="alert" className="text-[12px] text-[var(--ios-red)]">That password did not work.</p>}
      <button className={BTN_PRIMARY} disabled={!value}>Open</button>
    </form>
  );
}

/** One page, drawn as sharply as the screen can show it. */
export function PageCanvas({ doc, n, scale, turns = 0, onDrawn }: { doc: PDFDocumentProxy; n: number; scale: number; turns?: number; onDrawn?: (c: HTMLCanvasElement) => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const drawn = useRef(onDrawn);
  drawn.current = onDrawn;
  useEffect(() => {
    let task: { cancel(): void; promise: Promise<void> } | undefined;
    let gone = false;
    doc
      .getPage(n)
      .then(async (page) => {
        if (gone) return;
        const rotation = (page.rotate + turns * 90) % 360;
        const css = page.getViewport({ scale, rotation });
        const sharp = Math.min(window.devicePixelRatio || 1, Math.sqrt(16e6 / (css.width * css.height)));
        const viewport = page.getViewport({ scale: scale * sharp, rotation });
        // Draw out of sight, then swap, so zooming never flashes white.
        const next = document.createElement("canvas");
        next.width = Math.ceil(viewport.width);
        next.height = Math.ceil(viewport.height);
        task = page.render({ canvas: next, viewport });
        await task.promise;
        const c = ref.current;
        if (gone || !c) return;
        c.width = next.width;
        c.height = next.height;
        c.getContext("2d")!.drawImage(next, 0, 0);
        drawn.current?.(c);
      })
      .catch((e) => {
        if (e?.name !== "RenderingCancelledException") console.error(e);
      });
    return () => {
      gone = true;
      task?.cancel();
    };
  }, [doc, n, scale, turns]);
  return <canvas ref={ref} role="img" aria-label={`Page ${n}`} className="block h-full w-full bg-white" />;
}
export function useSizes(doc?: PDFDocumentProxy) {
  const [sizes, setSizes] = useState<{ w: number; h: number }[]>([]);
  useEffect(() => {
    setSizes([]);
    if (!doc) return;
    let gone = false;
    Promise.all(Array.from({ length: doc.numPages }, async (_, i) => {
      const v = (await doc.getPage(i + 1)).getViewport({ scale: 1 });
      return { w: v.width, h: v.height };
    })).then((s) => !gone && setSizes(s), () => {});
    return () => {
      gone = true;
    };
  }, [doc]);
  return sizes;
}
export function useWidth<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [width, setWidth] = useState(0);
  useLayoutEffect(() => {
    if (!ref.current) return;
    const watch = new ResizeObserver(([e]) => setWidth(Math.floor(e.contentRect.width)));
    watch.observe(ref.current);
    return () => watch.disconnect();
  }, []);
  return [ref, width] as const;
}

// ---------- Reading ----------
type Hit = { page: number; start: number; end: number };
const TEXT_CSS = `.pdf-text{position:absolute;inset:0;overflow:clip;line-height:1;text-align:initial;transform-origin:0 0;--min-font-size:1;--text-scale-factor:calc(var(--total-scale-factor)*var(--min-font-size));--min-font-size-inv:calc(1/var(--min-font-size))}
.pdf-text :is(span,br){color:transparent;position:absolute;white-space:pre;cursor:text;transform-origin:0 0}
.pdf-text>:not(.markedContent),.pdf-text .markedContent span:not(.markedContent){--font-height:0;--scale-x:1;--rotate:0deg;font-size:calc(var(--text-scale-factor)*var(--font-height));transform:rotate(var(--rotate)) scaleX(var(--scale-x)) scale(var(--min-font-size-inv))}
.pdf-text .markedContent{display:contents}.pdf-text ::selection{background:#365fe555}`;

function ReadPage({ doc, n, scale, size, hits, current, root }: { doc: PDFDocumentProxy; n: number; scale: number; size: { w: number; h: number }; hits: Hit[]; current?: Hit; root: React.RefObject<HTMLDivElement | null> }) {
  const box = useRef<HTMLDivElement>(null);
  const text = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  const [layer, setLayer] = useState<TextLayer>();
  const [marks, setMarks] = useState<{ x: number; y: number; w: number; h: number; on: boolean }[]>([]);
  useEffect(() => {
    const watch = new IntersectionObserver(([e]) => setNear(e.isIntersecting), { root: root.current, rootMargin: "900px 0px" });
    watch.observe(box.current!);
    return () => watch.disconnect();
  }, [root]);
  useEffect(() => {
    const host = text.current;
    if (!near || !host) return setLayer(undefined);
    let gone = false;
    let l: TextLayer | undefined;
    void doc.getPage(n).then(async (page) => {
      if (gone) return;
      host.replaceChildren();
      l = new TextLayer({ textContentSource: await page.getTextContent(), container: host, viewport: page.getViewport({ scale }) });
      await l.render();
      if (!gone) setLayer(l);
    }).catch(() => {});
    return () => {
      gone = true;
      l?.cancel();
    };
  }, [doc, n, scale, near]);
  useEffect(() => {
    if (!layer || !hits.length) return setMarks([]);
    // Turn character positions into rectangles by asking the browser where that text sits.
    const base = box.current!.getBoundingClientRect();
    const found: typeof marks = [];
    for (const hit of hits) {
      let at = 0;
      layer.textContentItemsStr.forEach((s, i) => {
        const node = layer.textDivs[i]?.firstChild;
        const [a, b] = [Math.max(hit.start - at, 0), Math.min(hit.end - at, s.length)];
        at += s.length;
        if (!node || a >= b) return;
        const range = document.createRange();
        range.setStart(node, a);
        range.setEnd(node, b);
        const r = range.getBoundingClientRect();
        found.push({ x: r.left - base.left, y: r.top - base.top, w: r.width, h: r.height, on: hit === current });
      });
    }
    setMarks(found);
  }, [layer, hits, current]);
  return (
    <div ref={box} data-page={n} className="relative mx-auto mb-4 bg-white shadow-md" style={{ width: size.w * scale, height: size.h * scale }}>
      {near && <PageCanvas doc={doc} n={n} scale={scale} />}
      {marks.map((m, i) => (
        <mark key={i} data-current={m.on || undefined} className="pointer-events-none absolute rounded-[2px]" style={{ left: m.x, top: m.y, width: m.w, height: m.h, background: m.on ? "#ff950099" : "#ffd60a77" }} />
      ))}
      <div ref={text} className="pdf-text" style={{ "--total-scale-factor": scale, "--scale-factor": scale } as React.CSSProperties} />
    </div>
  );
}

function Viewer({ doc }: { doc: PDFDocumentProxy }) {
  const sizes = useSizes(doc);
  const [scroller, width] = useWidth<HTMLDivElement>();
  const [zoom, setZoom] = useState(1);
  const [page, setPage] = useState(1);
  const [typed, setTyped] = useState("1");
  const [query, setQuery] = useState("");
  const [texts, setTexts] = useState<string[]>();
  const [at, setAt] = useState(0);
  const widest = Math.max(...sizes.map((s) => s.w), 1);
  const scale = width ? (Math.min(width - 32, 900) / widest) * zoom : 0;
  useEffect(() => setTyped(String(page)), [page]);
  // The words are only read when someone searches, so long files open at once.
  const searching = query.trim().length > 0;
  useEffect(() => {
    if (!searching || texts) return;
    let gone = false;
    void (async () => {
      const all: string[] = [];
      for (let n = 1; n <= doc.numPages && !gone; n++) all.push((await (await doc.getPage(n)).getTextContent()).items.map((i) => ("str" in i ? i.str : "")).join(""));
      if (!gone) setTexts(all);
    })();
    return () => {
      gone = true;
    };
  }, [doc, searching, texts]);
  const hits = useMemo(() => {
    if (!texts || !searching) return [];
    // Line ends carry no space in a PDF, so spaces in the search may match nothing at all.
    const pattern = new RegExp(query.trim().split(/\s+/).map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("\\s*"), "gi");
    return texts.flatMap((t, i) => [...t.matchAll(pattern)].map((m): Hit => ({ page: i + 1, start: m.index, end: m.index + m[0].length })));
  }, [texts, query, searching]);
  const byPage = useMemo(() => Map.groupBy?.(hits, (h) => h.page) ?? new Map(sizes.map((_, i) => [i + 1, hits.filter((h) => h.page === i + 1)])), [hits, sizes]);
  const none = useMemo<Hit[]>(() => [], []);
  const go = useCallback((n: number) => {
    const el = scroller.current?.querySelector<HTMLElement>(`[data-page="${n}"]`);
    if (el) scroller.current!.scrollTo({ top: el.offsetTop - 12 });
  }, []);
  useEffect(() => setAt(0), [query]);
  useEffect(() => {
    const hit = hits[at];
    if (!hit) return;
    go(hit.page);
    // The page may still be drawing, so look for the marked words a few times.
    let tries = 0;
    const timer = setInterval(() => {
      const mark = scroller.current?.querySelector("mark[data-current]");
      if (mark) mark.scrollIntoView({ block: "center" });
      if (mark || ++tries > 20) clearInterval(timer);
    }, 80);
    return () => clearInterval(timer);
  }, [hits, at, go]);
  const step = (d: number) => hits.length && setAt((at + d + hits.length) % hits.length);
  const zoomBy = (f: number) => setZoom((z) => Math.min(4, Math.max(0.4, +(z * f).toFixed(2))));
  return (
    <>
      <style>{TEXT_CSS}</style>
      <div className="mb-3 flex flex-wrap items-center gap-2 text-[12.5px]">
        <form className="flex items-center gap-1.5" onSubmit={(e) => (e.preventDefault(), go(Math.min(doc.numPages, Math.max(1, Math.round(+typed) || 1))))}>
          <input aria-label="Page" inputMode="numeric" value={typed} onChange={(e) => setTyped(e.target.value)} className={INPUT_CLS + " !w-14 text-center"} /> of {doc.numPages}
        </form>
        <button type="button" aria-label="Zoom out" className={BTN_SECONDARY} onClick={() => zoomBy(1 / 1.25)}>−</button>
        <button type="button" className={BTN_SECONDARY + " tabular-nums"} onClick={() => setZoom(1)}>{zoom === 1 ? "Fit width" : `${Math.round(zoom * 100)}%`}</button>
        <button type="button" aria-label="Zoom in" className={BTN_SECONDARY} onClick={() => zoomBy(1.25)}>+</button>
        <div className="ml-auto flex items-center gap-1.5">
          <input type="search" aria-label="Search in this PDF" placeholder="Search" value={query} onChange={(e) => setQuery(e.target.value)} onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), step(e.shiftKey ? -1 : 1))} className={INPUT_CLS + " !w-44"} />
          <span role="status" className="min-w-16 text-secondary tabular-nums">{!searching ? "" : !texts ? "Reading…" : hits.length ? `${at + 1} of ${hits.length}` : "No matches"}</span>
          <button type="button" aria-label="Previous match" disabled={!hits.length} className={BTN_SECONDARY} onClick={() => step(-1)}>↑</button>
          <button type="button" aria-label="Next match" disabled={!hits.length} className={BTN_SECONDARY} onClick={() => step(1)}>↓</button>
        </div>
      </div>
      <div
        ref={scroller}
        tabIndex={0}
        aria-label="Pages"
        className="relative h-[min(78vh,1000px)] overflow-auto rounded-xl bg-[#e4e7ec] p-4 outline-none dark:bg-black/40"
        onScroll={(e) => {
          const box = e.currentTarget;
          const middle = box.scrollTop + box.clientHeight / 3;
          const pages = [...box.querySelectorAll<HTMLElement>("[data-page]")];
          setPage(Number(pages.findLast((p) => p.offsetTop <= middle)?.dataset.page ?? 1));
        }}
      >
        {scale > 0 && sizes.map((s, i) => <ReadPage key={i} doc={doc} n={i + 1} size={s} scale={scale} root={scroller} hits={byPage.get(i + 1) ?? none} current={hits[at]} />)}
      </div>
    </>
  );
}

// ---------- Presenting ----------
function Presenter({ doc }: { doc: PDFDocumentProxy }) {
  const stage = useRef<HTMLDivElement>(null);
  const sizes = useSizes(doc);
  const [n, setN] = useState(1);
  const [full, setFull] = useState(false);
  const [space, setSpace] = useState({ w: 0, h: 0 });
  const [idle, setIdle] = useState(false);
  const [problem, setProblem] = useState("");
  const timer = useRef(0);
  useEffect(() => {
    const el = stage.current!;
    const watch = new ResizeObserver(() => setSpace({ w: el.clientWidth, h: el.clientHeight }));
    watch.observe(el);
    const change = () => setFull(document.fullscreenElement === el);
    document.addEventListener("fullscreenchange", change);
    return () => {
      watch.disconnect();
      document.removeEventListener("fullscreenchange", change);
      clearTimeout(timer.current);
    };
  }, []);
  const go = (to: number) => setN(Math.min(doc.numPages, Math.max(1, to)));
  const start = async () => {
    setProblem("");
    stage.current!.focus();
    try {
      await stage.current!.requestFullscreen();
    } catch {
      setProblem("This browser did not allow full screen. The slides and keys still work here.");
    }
  };
  const wake = () => {
    setIdle(false);
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setIdle(true), 2200);
  };
  const keys = (e: KeyboardEvent) => {
    const to = { ArrowRight: n + 1, ArrowDown: n + 1, PageDown: n + 1, " ": e.shiftKey ? n - 1 : n + 1, Enter: n + 1, ArrowLeft: n - 1, ArrowUp: n - 1, PageUp: n - 1, Backspace: n - 1, Home: 1, End: doc.numPages }[e.key];
    if (e.key === "f" && !e.ctrlKey && !e.metaKey) void (full ? document.exitFullscreen() : start());
    if (to === undefined) return;
    e.preventDefault();
    go(to);
  };
  const fit = (i: number) => Math.min(space.w / sizes[i - 1].w, space.h / sizes[i - 1].h);
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-3 text-[12.5px]">
        <button type="button" className={BTN_PRIMARY} onClick={start}>Present full screen</button>
        <span className="text-secondary">Arrow keys or space to move, Esc to leave.</span>
      </div>
      {problem && <p role="alert" className="text-[12px]">{problem}</p>}
      <div
        ref={stage}
        tabIndex={0}
        role="group"
        aria-label="Slides"
        onKeyDown={keys}
        onPointerMove={wake}
        onClick={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          go(n + (e.clientX - r.left < r.width * 0.3 ? -1 : 1));
        }}
        className={"relative flex items-center justify-center overflow-hidden bg-black outline-none " + (full ? "h-screen w-screen" : "aspect-video w-full rounded-xl")}
        style={{ cursor: full && idle ? "none" : "pointer" }}
      >
        {sizes.length > 0 && space.w > 0 &&
          // The next slide is drawn ahead of time, so moving on is instant.
          [n, n + 1].filter((i) => i <= doc.numPages).map((i) => (
            <div key={i} hidden={i !== n} style={{ width: sizes[i - 1].w * fit(i), height: sizes[i - 1].h * fit(i) }}>
              <PageCanvas doc={doc} n={i} scale={fit(i)} />
            </div>
          ))}
        <span role="status" className="absolute bottom-3 right-4 rounded-md bg-black/60 px-2 py-1 text-[12px] tabular-nums text-white transition-opacity" style={{ opacity: full && idle ? 0 : 1 }}>
          {n} / {doc.numPages}
        </span>
      </div>
    </div>
  );
}

// ---------- Capturing ----------
const inside = (e: PointerEvent<HTMLElement>) => {
  const r = e.currentTarget.getBoundingClientRect();
  const clamp = (v: number) => Math.max(0, Math.min(1, v));
  return [clamp((e.clientX - r.left) / r.width), clamp((e.clientY - r.top) / r.height)] as const;
};
function Capture({ doc, name }: { doc: PDFDocumentProxy; name: string }) {
  const sizes = useSizes(doc);
  const [host, width] = useWidth<HTMLDivElement>();
  const [n, setN] = useState(1);
  const [box, setBox] = useState<{ x: number; y: number; w: number; h: number }>();
  const [shot, setShot] = useState<{ blob: Blob; url: string; w: number; h: number }>();
  const [status, setStatus] = useState("");
  const from = useRef<readonly [number, number] | null>(null);
  const size = sizes[n - 1];
  const scale = size && width ? Math.min(width, 900) / size.w : 0;
  useEffect(() => () => void (shot && URL.revokeObjectURL(shot.url)), [shot]);
  const cut = async (b: NonNullable<typeof box>) => {
    try {
      const page = await doc.getPage(n);
      // Four times the page size, drawn again from the PDF rather than copied from the screen.
      const s = Math.min(4, Math.sqrt(16e6 / (b.w * size.w * b.h * size.h)));
      const c = document.createElement("canvas");
      c.width = Math.max(1, Math.round(b.w * size.w * s));
      c.height = Math.max(1, Math.round(b.h * size.h * s));
      await page.render({ canvas: c, viewport: page.getViewport({ scale: s, offsetX: -b.x * size.w * s, offsetY: -b.y * size.h * s }) }).promise;
      const blob = await new Promise<Blob>((ok, no) => c.toBlob((v) => (v ? ok(v) : no(new Error("The picture could not be made."))), "image/png"));
      setShot({ blob, url: URL.createObjectURL(blob), w: c.width, h: c.height });
      setStatus("");
    } catch (e) {
      setStatus((e as Error).message);
    }
  };
  const drag = (e: PointerEvent<HTMLElement>) => {
    const [a, b] = [from.current!, inside(e)];
    return { x: Math.min(a[0], b[0]), y: Math.min(a[1], b[1]), w: Math.abs(a[0] - b[0]), h: Math.abs(a[1] - b[1]) };
  };
  const turn = (to: number) => (setN(to), setBox(undefined));
  return (
    <div className="studio-columns">
      <SectionCard
        title="Drag over the part you want"
        right={
          <div className="flex items-center gap-2 text-[12px]">
            <button type="button" className={BTN_SECONDARY} disabled={n === 1} onClick={() => turn(n - 1)}>Previous</button>
            <span className="tabular-nums">{n} / {doc.numPages}</span>
            <button type="button" className={BTN_SECONDARY} disabled={n === doc.numPages} onClick={() => turn(n + 1)}>Next</button>
          </div>
        }
      >
        <div ref={host}>
          {scale > 0 && (
            <div
              className="relative mx-auto cursor-crosshair select-none overflow-hidden shadow-md"
              style={{ width: size.w * scale, height: size.h * scale, touchAction: "none" }}
              onPointerDown={(e) => {
                from.current = inside(e);
                setBox(undefined);
                e.currentTarget.setPointerCapture(e.pointerId);
              }}
              onPointerMove={(e) => from.current && setBox(drag(e))}
              onPointerCancel={() => (from.current = null)}
              onPointerUp={(e) => {
                if (!from.current) return;
                const b = drag(e);
                from.current = null;
                if (b.w * size.w < 3 || b.h * size.h < 3) return setBox(undefined);
                setBox(b);
                void cut(b);
              }}
            >
              <PageCanvas doc={doc} n={n} scale={scale} />
              {box && <div className="pointer-events-none absolute border-2 border-[var(--ios-blue)]" style={{ left: `${box.x * 100}%`, top: `${box.y * 100}%`, width: `${box.w * 100}%`, height: `${box.h * 100}%`, boxShadow: "0 0 0 9999px #0006" }} />}
            </div>
          )}
        </div>
      </SectionCard>
      <SectionCard
        title="Picture"
        right={
          shot && (
            <div className="flex gap-2">
              <button type="button" className={BTN_SECONDARY} onClick={() => navigator.clipboard.write([new ClipboardItem({ "image/png": shot.blob })]).then(() => setStatus("Copied."), () => setStatus("This browser did not allow copying. Use Download."))}>Copy</button>
              <button type="button" className={BTN_PRIMARY} onClick={() => downloadBlob(shot.blob, `${name.replace(/\.pdf$/i, "")}-page-${n}.png`)}>Download</button>
            </div>
          )
        }
      >
        {shot ? (
          <figure className="space-y-2">
            <img src={shot.url} alt="Captured part of the page" className="mx-auto max-h-[60vh] rounded-lg border border-black/10 bg-white" />
            <figcaption className="text-center text-[12px] text-secondary">{shot.w} × {shot.h} PNG</figcaption>
          </figure>
        ) : (
          <div className="editor-surface flex min-h-[200px] items-center justify-center p-6 text-center text-[13px] text-secondary">Your picture appears here.</div>
        )}
        <p role="status" className="mt-2 text-[12px]">{status}</p>
      </SectionCard>
    </div>
  );
}

export function PdfDesk({ meta, initialData }: ToolComponentProps) {
  const [file, setFile] = useState<File | undefined>(initialData?.files?.[0]);
  const { doc, error, ask } = usePdf(file);
  const Screen = { "pdf-presentation": Presenter, "pdf-screenshot": Capture }[meta.id] ?? Viewer;
  if (!file) return <FileDropZone accept=".pdf,application/pdf" label="Choose or drop a PDF" hint={meta.hint ?? "It opens on this computer and is not uploaded."} onFiles={([f]) => setFile(f)} />;
  return (
    <div className="min-w-0 space-y-3">
      <div className="flex items-center justify-between gap-3">
        <span className="truncate text-[13px] font-medium">{file.name}</span>
        <button type="button" className={BTN_SECONDARY} onClick={() => setFile(undefined)}>Open another</button>
      </div>
      {error ? <p role="alert" className="text-[var(--ios-red)]">{error}</p> : ask ? <Password ask={ask} /> : doc ? <Screen key={doc.fingerprints[0]} doc={doc} name={file.name} /> : <p role="status" className="text-[13px] text-secondary">Opening…</p>}
    </div>
  );
}
