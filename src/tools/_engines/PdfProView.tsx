import { PdfRaster } from "./PdfRaster";
import { useEffect, useState } from "react";
import { degrees, PDFDocument, rgb, StandardFonts } from "pdf-lib";

import * as pdfjsLib from "pdfjs-dist";
import type { ToolComponentProps } from "@/engines/types";
import {
  BTN_PRIMARY,
  BTN_SECONDARY,
  CopyButton,
  DownloadButton,
  downloadBlob,
  FileDropZone,
  INPUT_CLS,
  PipeBar,
  SectionCard,
  StatTile,
  TEXTAREA_CLS,
} from "./ui";

pdfjsLib.GlobalWorkerOptions.workerSrc = new URL("pdfjs-dist/build/pdf.worker.min.mjs", import.meta.url).toString();

export function PdfProView({ meta, initialData, onPipe }: ToolComponentProps) {
  const impl = meta.id === "pdf-rotate" ? "pdf-rotate" : meta.impl;
  const organize = impl === "pdf-studio" && !["annotate", "sign"].includes(String(meta.preset?.focus));
  const raster = ["pdf-redact", "pdf-flatten", "pdf-compress", "pdf-to-images"].includes(impl);
  const [version, setVersion] = useState(0);
  const [files, setFiles] = useState<File[]>(initialData?.files ?? []);
  const [textInput, setTextInput] = useState(
    initialData?.text ||
      "Dropmill Document\n\nGenerated 100% locally in your browser using pdf-lib with zero server uploads.",
  );
  const [pageRange, setPageRange] = useState("1");
  const [watermarkText, setWatermarkText] = useState("CONFIDENTIAL");
  const [rotateAngle, setRotateAngle] = useState(90);
  const [pageCount, setPageCount] = useState<number>(0);
  const [extractedText, setExtractedText] = useState("");
  const [pageThumbs, setPageThumbs] = useState<string[]>([]);
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setExtractedText("");
    setPageThumbs([]);
    setPageCount(0);
    setStatus("");
    if (raster || !files.length || !files[0].name.toLowerCase().endsWith(".pdf")) return;
    let cancelled = false;
    (async () => {
      try {
        const buf = await files[0].arrayBuffer();
        const task = pdfjsLib.getDocument({ data: new Uint8Array(buf) });
        const doc = await task.promise;
        if (cancelled) {
          await task.destroy();
          return;
        }
        setPageCount(doc.numPages);
        if (impl === "pdf-studio" && !["pdf-delete-pages", "pdf-duplicate"].includes(meta.id))
          setPageRange("1-" + doc.numPages);

        // Render up to 6 page previews locally via pdfjs-dist
        const previews: string[] = [];
        let fullText = "";
        const limit = impl === "pdf-to-text" || impl === "pdf-text-stats" ? doc.numPages : Math.min(6, doc.numPages);
        for (let i = 1; i <= limit; i++) {
          if (cancelled) break;
          const page = await doc.getPage(i);
          if (
            impl === "pdf-to-text" ||
            impl === "pdf-text-stats" ||
            impl === "pdf-viewer" ||
            impl === "pdf-inspector"
          ) {
            const tc = await page.getTextContent();
            fullText += `--- Page ${i} ---\n` + tc.items.map((it) => ("str" in it ? it.str : "")).join(" ") + "\n\n";
          }
          if (i <= 6) {
            const vp = page.getViewport({ scale: 1.1 });
            const canvas = document.createElement("canvas");
            canvas.width = vp.width;
            canvas.height = vp.height;
            await page.render({ canvasContext: canvas.getContext("2d")!, viewport: vp, canvas }).promise;
            previews.push(canvas.toDataURL("image/png"));
          }
        }
        if (!cancelled) {
          setPageThumbs(previews);
          setExtractedText(fullText.trim());
        }
        await task.destroy();
      } catch (e) {
        if (!cancelled) setStatus(e instanceof Error ? e.message : "Could not inspect PDF");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [files, impl]);

  const runPdfAction = async () => {
    setBusy(true);
    setStatus("");
    try {
      if (impl === "text-to-pdf" || impl === "office-to-pdf" || impl === "excel-to-pdf") {
        const pdf = await PDFDocument.create();
        const font = await pdf.embedFont(StandardFonts.Helvetica);
        let page = pdf.addPage([612, 792]);
        const lines = textInput.split(/\r?\n/);
        let y = 740;
        for (const line of lines) {
          let part = "";
          for (const char of line.replaceAll("\t", "    ")) {
            if (font.widthOfTextAtSize(part + char, 12) > 516) {
              if (y < 40) {
                page = pdf.addPage([612, 792]);
                y = 740;
              }
              page.drawText(part, { x: 48, y, size: 12, font });
              y -= 18;
              part = "";
            }
            part += char;
          }
          if (y < 40) {
            page = pdf.addPage([612, 792]);
            y = 740;
          }
          page.drawText(part, { x: 48, y, size: 12, font });
          y -= 18;
        }
        const bytes = await pdf.save();
        downloadBlob(new Blob([bytes as unknown as BlobPart], { type: "application/pdf" }), `${meta.id}.pdf`);
        setStatus("Generated PDF locally.");
        return;
      }

      if (impl === "images-to-pdf" && files.length) {
        const pdf = await PDFDocument.create();
        for (const f of files) {
          const bytes = await f.arrayBuffer();
          const img = f.type.includes("png") ? await pdf.embedPng(bytes) : await pdf.embedJpg(bytes);
          const page = pdf.addPage([img.width, img.height]);
          page.drawImage(img, { x: 0, y: 0, width: img.width, height: img.height });
        }
        const out = await pdf.save();
        downloadBlob(new Blob([out as unknown as BlobPart], { type: "application/pdf" }), "images-merged.pdf");
        setStatus(`Created PDF from ${files.length} image(s).`);
        return;
      }

      if (!files.length) return;

      if (impl === "pdf-merge") {
        const merged = await PDFDocument.create();
        for (const f of files) {
          const src = await PDFDocument.load(await f.arrayBuffer());
          const copied = await merged.copyPages(src, src.getPageIndices());
          copied.forEach((p) => merged.addPage(p));
        }
        const bytes = await merged.save();
        downloadBlob(new Blob([bytes as unknown as BlobPart], { type: "application/pdf" }), "merged.pdf");
        setStatus(`Merged ${files.length} PDF(s).`);
        return;
      }

      if (impl === "pdf-to-text" || impl === "pdf-text-stats") {
        if (!extractedText) throw Error("No text available yet. For scans, use OCR.");
        downloadBlob(new Blob([extractedText], { type: "text/plain" }), "document.txt");
        return;
      }

      const src = await PDFDocument.load(await files[0].arrayBuffer());
      if (impl === "pdf-split" || impl === "pdf-studio") {
        const all = src.getPageIndices();
        const indices = pageRange.split(",").flatMap((raw) => {
          const match = /^(\d+)(?:-(\d+))?$/.exec(raw.trim());
          if (!match) throw Error("Use page numbers or ranges such as 1,3-5.");
          const first = Number(match[1]),
            last = Number(match[2] ?? match[1]);
          if (first < 1 || last > all.length || last < first) throw Error("Invalid page range.");
          return all.slice(first - 1, last);
        });
        const order =
          meta.id === "pdf-delete-pages"
            ? all.filter((i) => !indices.includes(i))
            : meta.id === "pdf-reverse"
              ? all.reverse()
              : meta.id === "pdf-duplicate"
                ? all.flatMap((i) => (indices.includes(i) ? [i, i] : [i]))
                : indices;
        if (!order.length) throw Error("Keep at least one page.");
        const out = await PDFDocument.create();
        const copied = await out.copyPages(src, order);
        copied.forEach((p) => out.addPage(p));
        downloadBlob(new Blob([(await out.save()) as unknown as BlobPart], { type: "application/pdf" }), "split.pdf");
        setStatus("Extracted requested pages.");
      } else if (impl === "pdf-rotate") {
        src.getPages().forEach((p) => p.setRotation(degrees((p.getRotation().angle + rotateAngle) % 360)));
        downloadBlob(new Blob([(await src.save()) as unknown as BlobPart], { type: "application/pdf" }), "rotated.pdf");
        setStatus(`Rotated all pages by ${rotateAngle}°.`);
      } else if (impl === "pdf-watermark" || impl === "pdf-stamp") {
        const font = await src.embedFont(StandardFonts.HelveticaBold);
        src.getPages().forEach((p) => {
          const { width, height } = p.getSize();
          p.drawText(watermarkText, {
            x: width / 4,
            y: height / 2,
            size: 38,
            font,
            color: rgb(0.85, 0.15, 0.2),
            opacity: 0.3,
            rotate: degrees(35),
          });
        });
        downloadBlob(
          new Blob([(await src.save()) as unknown as BlobPart], { type: "application/pdf" }),
          "watermarked.pdf",
        );
        setStatus("Applied stamp watermark.");
      } else if (impl === "pdf-page-numbers") {
        const font = await src.embedFont(StandardFonts.Helvetica);
        src.getPages().forEach((p, idx) => {
          p.drawText(`Page ${idx + 1} / ${src.getPageCount()}`, {
            x: 24,
            y: 18,
            size: 10,
            font,
            color: rgb(0.3, 0.3, 0.35),
          });
        });
        downloadBlob(
          new Blob([(await src.save()) as unknown as BlobPart], { type: "application/pdf" }),
          "numbered.pdf",
        );
        setStatus("Added page numbers.");
      } else {
        setStatus("This tool currently supports preview only. No changes were made.");
      }
    } catch (e) {
      setStatus(e instanceof Error ? e.message : "PDF operation error");
    } finally {
      setBusy(false);
    }
  };

  if (impl === "text-to-pdf" || impl === "office-to-pdf" || impl === "excel-to-pdf") {
    return (
      <div className="studio-columns">
        <SectionCard title="Document Text / CSV / Markdown Content">
          <textarea value={textInput} onChange={(e) => setTextInput(e.target.value)} className={TEXTAREA_CLS + " min-h-[300px]"} />
        </SectionCard>
        <SectionCard
          title="PDF Page Layout & Export"
          right={<DownloadButton label={busy ? "Generating PDF…" : "Generate & Download PDF"} onClick={runPdfAction} />}
        >
          <div className="space-y-4">
            <div className="grid grid-cols-1 @md:grid-cols-2 gap-3">
              <StatTile label="Page Size" value="US Letter (612×792)" />
              <StatTile label="Lines" value={textInput ? textInput.split(/\r?\n/).length : 0} />
              <StatTile label="Font" value="Helvetica 12 pt" />
              <StatTile label="Engine" value="pdf-lib (100% Local)" />
            </div>
            {status && <div className="text-[12.5px] font-medium text-[var(--ios-green)]">{status}</div>}
          </div>
        </SectionCard>
      </div>
    );
  }

  if (raster)
    return (
      <div className="space-y-4">
        <FileDropZone
          accept=".pdf,application/pdf"
          label={files[0]?.name || "Choose or drop a PDF"}
          hint="Drop a PDF to rasterize, redact, flatten, or compress locally"
          onFiles={(list) => {
            setVersion((v) => v + 1);
            setFiles(list);
          }}
        />
        {files[0] && <PdfRaster key={version} file={files[0]} id={meta.id} />}
      </div>
    );

  return (
    <div className="space-y-4">
      <div className="studio-columns">
        <SectionCard title={impl === "images-to-pdf" ? "Image source & export" : "PDF source & options"}>
          <div className="voice-input">
            <FileDropZone
              accept={impl === "images-to-pdf" ? "image/*" : ".pdf,application/pdf"}
              multiple={impl === "pdf-merge" || impl === "images-to-pdf" || Boolean(meta.multiple)}
              label={
                files.length
                  ? `${files.length} file(s) loaded — click or drop to replace`
                  : impl === "images-to-pdf"
                    ? "Choose PNG or JPEG images"
                    : "Drop PDF file(s) here"
              }
              hint={
                impl === "pdf-password"
                  ? "Password changes are unavailable. This tool cannot protect or unlock your file."
                  : meta.hint
              }
              onFiles={(f) => setFiles(f)}
            />

            {(impl === "pdf-split" || (organize && meta.id !== "pdf-reverse")) && (
              <label className="block text-[12px] font-medium text-muted-foreground">
                {meta.id === "pdf-delete-pages"
                  ? "Pages to delete"
                  : meta.id === "pdf-duplicate"
                    ? "Pages to duplicate"
                    : "Output page order (for example 1,3-5,2)"}
                <input value={pageRange} onChange={(e) => setPageRange(e.target.value)} className={INPUT_CLS + " mt-1.5"} />
              </label>
            )}

            {impl === "pdf-rotate" && (
              <div>
                <div className="mb-1.5 text-[12px] font-medium text-muted-foreground">Rotation angle</div>
                <div className="flex gap-2">
                  {[90, 180, 270].map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => setRotateAngle(d)}
                      className={rotateAngle === d ? BTN_PRIMARY : BTN_SECONDARY}
                    >
                      {d}°
                    </button>
                  ))}
                </div>
              </div>
            )}

            {(impl === "pdf-watermark" || impl === "pdf-stamp") && (
              <label className="block text-[12px] font-medium text-muted-foreground">
                Watermark / Stamp Text
                <input value={watermarkText} onChange={(e) => setWatermarkText(e.target.value)} className={INPUT_CLS + " mt-1.5"} />
              </label>
            )}

            <div className="flex flex-wrap items-center gap-3">
              {organize ||
              [
                "pdf-split",
                "pdf-merge",
                "pdf-rotate",
                "pdf-stamp",
                "pdf-watermark",
                "pdf-page-numbers",
                "pdf-text-stats",
                "pdf-to-text",
                "images-to-pdf",
              ].includes(impl) ? (
                <button className={BTN_PRIMARY} disabled={busy || !files.length} onClick={runPdfAction}>
                  {busy ? "Processing…" : "Run & download"}
                </button>
              ) : (
                <span className="text-xs text-secondary">Preview only · Editing is unavailable for this operation.</span>
              )}
              {status && <span className="text-[12px] text-[var(--ios-green)]">{status}</span>}
            </div>
          </div>
        </SectionCard>

        <SectionCard title={pageThumbs.length ? `Rendered Page Previews (${pageThumbs.length} shown)` : "Document details & preview"}>
          {files.length > 0 ? (
            <div className="space-y-4">
              <div className="grid grid-cols-1 @md:grid-cols-2 gap-2.5">
                <StatTile label="Files Loaded" value={files.length} />
                <StatTile label="Detected Pages" value={pageCount || "—"} />
                <StatTile label="File Size" value={`${(files[0].size / 1024).toFixed(1)} KB`} />
                <StatTile label="Engine" value="pdfjs-dist + pdf-lib" />
              </div>

              {pageThumbs.length > 0 && (
                <div className="grid grid-cols-1 @md:grid-cols-2 @2xl:grid-cols-3 gap-3">
                  {pageThumbs.map((src, i) => (
                    <div key={i} className="rounded-xl border border-black/10 bg-white p-1.5 text-center">
                      <img src={src} alt={`Page ${i + 1}`} className="w-full rounded-lg" />
                      <div className="mt-1 text-[10.5px] text-zinc-500">Page {i + 1}</div>
                    </div>
                  ))}
                </div>
              )}

              {extractedText && (
                <div>
                  <div className="mb-1.5 flex items-center justify-between">
                    <span className="text-[12px] font-medium text-muted-foreground">Extracted PDF Text</span>
                    <CopyButton value={extractedText} />
                  </div>
                  <textarea readOnly value={extractedText} className={TEXTAREA_CLS + " min-h-[200px]"} />
                </div>
              )}
            </div>
          ) : (
            <div className="flex flex-1 flex-col justify-between gap-4">
              <div className="grid grid-cols-1 @md:grid-cols-2 gap-2.5">
                <StatTile label="Mode" value={meta.name} />
                <StatTile label="Engine" value="pdfjs-dist + pdf-lib" />
              </div>
              <div className="editor-surface flex flex-1 min-h-[220px] items-center justify-center p-6 text-center text-[13px] text-secondary">
                {impl === "images-to-pdf"
                  ? "Select one or more PNG/JPEG images on the left to combine into a PDF."
                  : "Drop one or more PDF documents on the left to inspect pages and export locally."}
              </div>
            </div>
          )}
        </SectionCard>
      </div>

      <PipeBar
        targets={[
          { id: "pdf-merge", label: "Merge PDFs" },
          { id: "pdf-to-text", label: "Extract Text" },
          { id: "pdf-to-images", label: "Export Images" },
        ]}
        onPipe={onPipe}
        getPayload={() => ({ files, text: extractedText })}
      />
    </div>
  );
}
