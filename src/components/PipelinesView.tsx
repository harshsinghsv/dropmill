import { useEffect, useState } from "react";
import { PDFDocument, StandardFonts, degrees, rgb } from "pdf-lib";
import { zipSync } from "fflate";

import { deletePipeline, loadPipelines, savePipeline, type SavedPipeline } from "@/lib/storage";
import { formatBytes } from "@/lib/sniffer";
import { FileDropZone } from "@/tools/_engines/ui";
import { Workflow, FileStack, Images, Plus, Trash2, Play, X } from "lucide-react";

const DEFAULT_PIPELINES: SavedPipeline[] = [
  {
    id: "preset-web-img",
    name: "Web image optimizer",
    description: "Strip EXIF GPS metadata, resize to 75%, and export compact WebP.",
    inputKind: "image",
    createdAt: 1,
    steps: [
      { id: "s1", toolId: "exif-remover", label: "Strip EXIF", options: {} },
      { id: "s2", toolId: "image-resize", label: "Scale 75%", options: { scale: 0.75 } },
      {
        id: "s3",
        toolId: "image-compress",
        label: "Encode WebP (80%)",
        options: { quality: 0.8, format: "image/webp" },
      },
    ],
  },
  {
    id: "preset-bw-archive",
    name: "Grayscale images",
    description: "Convert dropped photos to crisp grayscale PNGs and bundle into a ZIP.",
    inputKind: "image",
    createdAt: 2,
    steps: [
      { id: "s1", toolId: "image-effects", label: "Grayscale Filter", options: { filter: "grayscale(100%)" } },
      { id: "s2", toolId: "image-convert", label: "Export PNG", options: { format: "image/png" } },
      { id: "s3", toolId: "zip-tool", label: "Bundle ZIP", options: {} },
    ],
  },
  {
    id: "preset-pdf-pack",
    name: "Confidential PDF binder",
    description: "Merge multiple PDFs, stamp page numbers, and apply a diagonal watermark.",
    inputKind: "pdf",
    createdAt: 3,
    steps: [
      { id: "s1", toolId: "pdf-merge", label: "Merge PDFs", options: {} },
      { id: "s2", toolId: "pdf-page-numbers", label: "Add Page Numbers", options: {} },
      { id: "s3", toolId: "pdf-watermark", label: "Watermark CONFIDENTIAL", options: { text: "CONFIDENTIAL" } },
    ],
  },
];

async function runPdfPipeline(
  files: File[],
  pipeline: SavedPipeline,
): Promise<{ blob: Blob; name: string; log: string[] }> {
  const doc = await PDFDocument.create();
  for (const f of files) {
    const src = await PDFDocument.load(await f.arrayBuffer());
    const copied = await doc.copyPages(src, src.getPageIndices());
    copied.forEach((p) => doc.addPage(p));
  }
  const pages = doc.getPages();
  const font = await doc.embedFont(StandardFonts.HelveticaBold);
  const wmStep = pipeline.steps.find((s) => s.toolId === "pdf-watermark");
  const numStep = pipeline.steps.find((s) => s.toolId === "pdf-page-numbers");
  pages.forEach((p, i) => {
    const { width, height } = p.getSize();
    if (numStep) {
      p.drawText(`${i + 1} / ${pages.length}`, {
        x: width / 2 - 14,
        y: 24,
        size: 10,
        font,
        color: rgb(0.4, 0.4, 0.45),
      });
    }
    if (wmStep) {
      p.drawText(String(wmStep.options.text || "CONFIDENTIAL"), {
        x: width * 0.16,
        y: height * 0.44,
        size: Math.max(24, Math.min(width, height) * 0.08),
        font,
        color: rgb(0.45, 0.45, 0.5),
        opacity: 0.2,
        rotate: degrees(35),
      });
    }
  });
  const bytes = await doc.save();
  const blob = new Blob([bytes.buffer as ArrayBuffer], { type: "application/pdf" });
  return {
    blob,
    name: "bound-dropmill.pdf",
    log: [`Merged ${files.length} PDF(s) → ${pages.length} pages (${formatBytes(blob.size)})`],
  };
}

async function runImagePipeline(
  files: File[],
  pipeline: SavedPipeline,
): Promise<{ blob: Blob; name: string; log: string[] }> {
  const log: string[] = [];
  const outputs: Record<string, Uint8Array> = {};
  let singleBlob: Blob | null = null;
  let singleName = "output.webp";

  const scale = Number(pipeline.steps.find((s) => s.toolId === "image-resize")?.options.scale ?? 1);
  const compStep = pipeline.steps.find((s) => s.toolId === "image-compress" || s.toolId === "image-convert");
  const format = String(compStep?.options.format ?? "image/webp");
  const quality = Number(compStep?.options.quality ?? 0.82);
  const filter = String(pipeline.steps.find((s) => s.toolId === "image-effects")?.options.filter ?? "none");
  const wantZip = pipeline.steps.some((s) => s.toolId === "zip-tool") || files.length > 1;
  const ext = format === "image/png" ? "png" : format === "image/jpeg" ? "jpg" : "webp";

  for (const f of files) {
    const url = URL.createObjectURL(f);
    try {
      const img = await new Promise<HTMLImageElement>((res, rej) => {
        const el = new Image();
        el.onload = () => res(el);
        el.onerror = rej;
        el.src = url;
      });
      const w = Math.max(1, Math.round(img.naturalWidth * scale));
      const h = Math.max(1, Math.round(img.naturalHeight * scale));
      const c = document.createElement("canvas");
      c.width = w;
      c.height = h;
      const ctx = c.getContext("2d")!;
      if (filter !== "none") ctx.filter = filter;
      ctx.drawImage(img, 0, 0, w, h);
      const blob = await new Promise<Blob>((res, rej) =>
        c.toBlob(
          (b) => (b ? res(b) : rej(new Error("Encode failed"))),
          format,
          format === "image/png" ? undefined : quality,
        ),
      );
      const stem = f.name.replace(/\.[^.]+$/, "");
      let outName = stem + "." + ext;
      for (let n = 2; outName in outputs; n++) outName = stem + " (" + n + ")." + ext;
      outputs[outName] = new Uint8Array(await blob.arrayBuffer());
      singleBlob = blob;
      singleName = outName;
      log.push(`${f.name} (${formatBytes(f.size)}) → ${outName} (${formatBytes(blob.size)})`);
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  if (wantZip) {
    const zipped = zipSync(outputs, { level: 6 });
    return {
      blob: new Blob([zipped.buffer as ArrayBuffer], { type: "application/zip" }),
      name: `${pipeline.id}-batch.zip`,
      log,
    };
  }
  return { blob: singleBlob!, name: singleName, log };
}

export function PipelinesView() {
  const [pipelines, setPipelines] = useState<SavedPipeline[]>(DEFAULT_PIPELINES);
  const [selectedId, setSelectedId] = useState<string>(DEFAULT_PIPELINES[0].id);
  const [files, setFiles] = useState<File[]>([]);
  const [busy, setBusy] = useState(false);
  const [logs, setLogs] = useState<string[]>([]);
  const [newName, setNewName] = useState("");
  const [newScale, setNewScale] = useState(0.8);
  const [newGrayscale, setNewGrayscale] = useState(false);
  const [newFormat, setNewFormat] = useState<"image/webp" | "image/png" | "image/jpeg">("image/webp");

  useEffect(() => {
    loadPipelines().then((custom) => {
      if (custom.length) setPipelines([...DEFAULT_PIPELINES, ...custom]);
    });
  }, []);

  const active = pipelines.find((p) => p.id === selectedId) ?? pipelines[0];

  const handleRun = async () => {
    if (!files.length || !active) return;
    setBusy(true);
    setLogs([]);
    try {
      const res =
        active.inputKind === "pdf" ? await runPdfPipeline(files, active) : await runImagePipeline(files, active);
      setLogs(res.log);
      const url = URL.createObjectURL(res.blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = res.name;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (e) {
      setLogs([e instanceof Error ? e.message : "Could not process these files. Check their format."]);
    } finally {
      setBusy(false);
    }
  };

  const handleCreate = async () => {
    if (!newName.trim()) return;
    const steps: SavedPipeline["steps"] = [
      { id: "s1", toolId: "exif-remover", label: "Strip EXIF", options: {} },
      { id: "s2", toolId: "image-resize", label: `Scale ${Math.round(newScale * 100)}%`, options: { scale: newScale } },
    ];
    if (newGrayscale)
      steps.push({ id: "s3", toolId: "image-effects", label: "Grayscale", options: { filter: "grayscale(100%)" } });
    steps.push({
      id: "s4",
      toolId: "image-compress",
      label: `Export ${newFormat.split("/")[1].toUpperCase()}`,
      options: { format: newFormat, quality: 0.82 },
    });
    steps.push({ id: "s5", toolId: "zip-tool", label: "ZIP Batch", options: {} });

    const created: SavedPipeline = {
      id: `custom-${Date.now()}`,
      name: newName.trim(),
      description: `Custom batch recipe (${steps.map((s) => s.label).join(" → ")})`,
      inputKind: "image",
      steps,
      createdAt: Date.now(),
    };
    await savePipeline(created);
    setPipelines((prev) => [...prev, created]);
    setFiles([]);
    setLogs([]);
    setSelectedId(created.id);
    setNewName("");
  };

  return (
    <div className="wb-stack">
      <div className="wb-recipes">
        <section className="wb-panel">
          <h2>
            <Workflow /> Recipes
          </h2>
          {pipelines.map((p) => (
            <div key={p.id} className="wb-recipe">
              <button
                disabled={busy}
                aria-pressed={active.id === p.id}
                onClick={() => {
                  if (p.inputKind !== active.inputKind) setFiles([]);
                  setSelectedId(p.id);
                  setLogs([]);
                }}
              >
                {p.inputKind === "pdf" ? <FileStack /> : <Images />}
                <span>
                  {p.name}
                  <small>
                    {p.steps.length} steps · {p.inputKind === "pdf" ? "PDF" : "Image"}
                  </small>
                </span>
              </button>
              {p.id.startsWith("custom-") && (
                <button
                  aria-label={"Delete " + p.name}
                  disabled={busy}
                  onClick={async () => {
                    if (!confirm("Delete recipe “" + p.name + "”?")) return;
                    await deletePipeline(p.id);
                    setPipelines((list) => list.filter((item) => item.id !== p.id));
                    if (active.id === p.id) {
                      setSelectedId(DEFAULT_PIPELINES[0].id);
                      setLogs([]);
                    }
                  }}
                >
                  <Trash2 size={16} />
                </button>
              )}
            </div>
          ))}
        </section>
        <section className="wb-panel">
          <h2>{active.name}</h2>
          <p>{active.description}</p>
          <ol className="wb-flow">
            {active.steps.map((step, i) => (
              <li key={step.id}>
                <b>{i + 1}</b>
                {step.label}
              </li>
            ))}
          </ol>
          <fieldset disabled={busy} className="min-w-0">
            <FileDropZone
              multiple
              accept={active.inputKind === "pdf" ? "application/pdf,.pdf" : "image/*"}
              label={active.inputKind === "pdf" ? "Choose or drop PDFs" : "Choose or drop images"}
              hint="Select one or more files"
              onFiles={(items) => {
                if (!busy) {
                  setFiles(items);
                  setLogs([]);
                }
              }}
            />
            {files.map((f, i) => (
              <div key={i} className="wb-file">
                <span>{f.name}</span>
                {formatBytes(f.size)}
                <button
                  aria-label={"Remove " + f.name}
                  onClick={() => {
                    setFiles(files.filter((_, j) => i !== j));
                    setLogs([]);
                  }}
                >
                  <X size={16} />
                </button>
              </div>
            ))}
          </fieldset>
          <button className="wb-primary mt-4" disabled={!files.length || busy} onClick={handleRun}>
            <Play size={15} />
            {busy ? "Processing…" : "Run & download"}
          </button>
          <div role="status">
            {logs.map((l, i) => (
              <p key={i}>{l}</p>
            ))}
          </div>
        </section>
      </div>
      <section className="wb-panel">
        <h2>
          <Plus /> New image recipe
        </h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-4">
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            aria-label="Recipe name"
            placeholder="Recipe name"
            className="rounded-lg bg-widget-page px-3 py-1.5 text-[12.5px] text-heading ring-1 ring-widget-ring sm:col-span-2"
          />
          <select
            aria-label="Output format"
            value={newFormat}
            onChange={(e) => setNewFormat(e.target.value as "image/webp" | "image/png" | "image/jpeg")}
            className="rounded-lg bg-widget-page px-3 py-1.5 text-[12.5px] text-heading ring-1 ring-widget-ring"
          >
            <option value="image/webp">WebP</option>
            <option value="image/jpeg">JPEG</option>
            <option value="image/png">PNG</option>
          </select>
          <button className="wb-primary" onClick={handleCreate} disabled={busy || !newName.trim()}>
            Save Recipe
          </button>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-4 text-[12px] text-secondary">
          <label className="flex items-center gap-2">
            Scale: {Math.round(newScale * 100)}%
            <input
              type="range"
              min={0.25}
              max={1}
              step={0.05}
              value={newScale}
              onChange={(e) => setNewScale(Number(e.target.value))}
            />
          </label>
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={newGrayscale} onChange={(e) => setNewGrayscale(e.target.checked)} />
            Apply Grayscale
          </label>
        </div>
      </section>
    </div>
  );
}
