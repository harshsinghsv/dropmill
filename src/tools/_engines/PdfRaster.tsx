import { useEffect, useRef, useState, type PointerEvent } from "react";
import { PDFDocument } from "pdf-lib";
import { getDocument, type PDFDocumentProxy } from "pdfjs-dist";
import { zipSync } from "fflate";
import { BTN_PRIMARY, BTN_SECONDARY, downloadBlob, SectionCard } from "./ui";

type Box = { page: number; x: number; y: number; w: number; h: number };
async function render(doc: PDFDocumentProxy, n: number, scale: number) {
  const page = await doc.getPage(n);
  const original = page.getViewport({ scale: 1 });
  const viewport = page.getViewport({
    scale: Math.min(scale, Math.sqrt(16000000 / (original.width * original.height))),
  });
  const canvas = document.createElement("canvas");
  canvas.width = Math.ceil(viewport.width);
  canvas.height = Math.ceil(viewport.height);
  await page.render({ canvas, viewport }).promise;
  return { canvas, width: original.width, height: original.height };
}

export async function rasterExport(doc: PDFDocumentProxy, id: string, boxes: Box[], progress: (n: number) => void) {
  const images = ["pdf-to-images", "pdf-to-jpg", "pdf-to-png", "pdf-to-webp"].includes(id);
  const mime =
    id === "pdf-to-jpg" || id === "pdf-compress" ? "image/jpeg" : id === "pdf-to-webp" ? "image/webp" : "image/png";
  if (id === "pdf-redact" && !boxes.length) throw Error("Draw a blackout before exporting.");
  const pdf = await PDFDocument.create();
  const entries: Record<string, Uint8Array> = {};
  for (let n = 1; n <= doc.numPages; n++) {
    progress(n);
    const { canvas, width, height } = await render(doc, n, id === "pdf-compress" ? 1.25 : 2);
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "#000";
    for (const b of boxes.filter((b) => b.page === n)) {
      const x = Math.floor(b.x * canvas.width),
        y = Math.floor(b.y * canvas.height);
      ctx.fillRect(x, y, Math.ceil((b.x + b.w) * canvas.width) - x, Math.ceil((b.y + b.h) * canvas.height) - y);
    }
    const blob = await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob(
        (b) => (b && b.type === mime ? resolve(b) : reject(Error("Page encoding failed."))),
        mime,
        id === "pdf-compress" ? 0.72 : 0.94,
      ),
    );
    const bytes = new Uint8Array(await blob.arrayBuffer());
    if (images) entries["page-" + String(n).padStart(4, "0") + "." + mime.split("/")[1]] = bytes;
    else {
      const image = mime === "image/jpeg" ? await pdf.embedJpg(bytes) : await pdf.embedPng(bytes);
      pdf.addPage([width, height]).drawImage(image, { x: 0, y: 0, width, height });
    }
    canvas.width = 0;
  }
  const bytes = images ? zipSync(entries, { level: 0 }) : await pdf.save();
  return new Blob([bytes as BlobPart], { type: images ? "application/zip" : "application/pdf" });
}

export function PdfRaster({ file, id }: { file: File; id: string }) {
  const [doc, setDoc] = useState<PDFDocumentProxy>();
  const [page, setPage] = useState(1);
  const [src, setSrc] = useState("");
  const [boxes, setBoxes] = useState<Box[]>([]);
  const [draft, setDraft] = useState<Box>();
  const [status, setStatus] = useState("Reading document…");
  const [busy, setBusy] = useState(false);
  const start = useRef<{ x: number; y: number } | null>(null);
  const redact = id === "pdf-redact";
  const images = id.startsWith("pdf-to-");
  useEffect(() => {
    let disposed = false,
      task: ReturnType<typeof getDocument> | undefined;
    file
      .arrayBuffer()
      .then(async (data) => {
        if (disposed) return;
        task = getDocument({ data });
        const d = await task.promise;
        if (!disposed) {
          setDoc(d);
          setStatus("");
        }
      })
      .catch((e) => {
        if (!disposed) setStatus(e.message);
      });
    return () => {
      disposed = true;
      void task?.destroy();
    };
  }, [file]);
  useEffect(() => {
    if (!doc) return;
    let cancelled = false;
    setSrc("");
    render(doc, page, 1.4)
      .then(({ canvas }) => {
        if (!cancelled) setSrc(canvas.toDataURL());
      })
      .catch((e) => {
        if (!cancelled) setStatus(e.message);
      });
    return () => {
      cancelled = true;
    };
  }, [doc, page]);
  function point(e: PointerEvent<HTMLDivElement>) {
    const r = e.currentTarget.getBoundingClientRect();
    const clamp = (v: number) => Math.max(0, Math.min(v, 1));
    return { x: clamp((e.clientX - r.left) / r.width), y: clamp((e.clientY - r.top) / r.height) };
  }
  function rect(e: PointerEvent<HTMLDivElement>) {
    const a = start.current!,
      b = point(e);
    return { page, x: Math.min(a.x, b.x), y: Math.min(a.y, b.y), w: Math.abs(a.x - b.x), h: Math.abs(a.y - b.y) };
  }
  async function save() {
    if (!doc) return;
    setBusy(true);
    try {
      const output = await rasterExport(doc, id, boxes, (n) =>
        setStatus("Processing page " + n + " of " + doc.numPages),
      );
      downloadBlob(output, id + (images ? ".zip" : ".pdf"));
      setStatus("Exported " + doc.numPages + " pages. Review the downloaded file.");
    } catch (e) {
      setStatus(String(e));
    } finally {
      setBusy(false);
    }
  }
  return (
    <SectionCard title={file.name}>
      <p className="mb-3 text-sm">
        {redact ? "Drag over the content you want to hide. Review every page before sharing. " : ""}
        {!images && "Export creates an image-only PDF. Links, forms and selectable text are lost."}
      </p>
      {doc && (
        <fieldset disabled={busy} className="flex flex-wrap gap-3 items-center text-sm">
          <button className={BTN_SECONDARY} disabled={page === 1} onClick={() => setPage(page - 1)}>
            Previous
          </button>
          {page} / {doc.numPages}
          <button className={BTN_SECONDARY} disabled={page === doc.numPages} onClick={() => setPage(page + 1)}>
            Next
          </button>
          {redact && (
            <button
              className={BTN_SECONDARY}
              disabled={!boxes.length}
              onClick={() => {
                setPage(boxes.at(-1)!.page);
                setBoxes(boxes.slice(0, -1));
              }}
            >
              Undo blackout ({boxes.length})
            </button>
          )}
          <button className={BTN_PRIMARY} disabled={!src || (redact && !boxes.length)} onClick={save}>
            Export all pages
          </button>
        </fieldset>
      )}
      <p role="status" className="my-2 text-sm">
        {status}
      </p>
      {src && (
        <div
          className="relative max-w-[850px] mx-auto select-none"
          style={{ touchAction: redact ? "none" : "auto", cursor: redact ? "crosshair" : "auto" }}
          onPointerDown={(e) => {
            if (!redact || busy || !e.isPrimary) return;
            start.current = point(e);
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerMove={(e) => {
            if (start.current && e.isPrimary) setDraft(rect(e));
          }}
          onPointerCancel={() => {
            start.current = null;
            setDraft(undefined);
          }}
          onPointerUp={(e) => {
            if (!start.current || !e.isPrimary) return;
            const box = rect(e);
            if (box.w > 0.001 && box.h > 0.001) setBoxes([...boxes, box]);
            start.current = null;
            setDraft(undefined);
          }}
        >
          <img draggable={false} alt={"Page " + page} className="block w-full pointer-events-none" src={src} />
          {(draft ? [...boxes, draft] : boxes)
            .filter((b) => b.page === page)
            .map((b, i) => (
              <div
                key={i}
                className="absolute bg-black pointer-events-none"
                style={{ left: b.x * 100 + "%", top: b.y * 100 + "%", width: b.w * 100 + "%", height: b.h * 100 + "%" }}
              />
            ))}
        </div>
      )}
    </SectionCard>
  );
}
