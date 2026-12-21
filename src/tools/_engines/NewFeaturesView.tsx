import { Whiteboard } from "./Whiteboard";
import { ImageStudio } from "./ImageStudio";
import { useEffect, useRef, useState } from "react";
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

export function NewFeaturesView({ meta, initialData, onPipe }: ToolComponentProps) {
  const impl = meta.impl;

  // 1) Offline OCR (tesseract.js)
  const [ocrFile, setOcrFile] = useState<File | null>(initialData?.files?.[0] ?? null);
  const [ocrText, setOcrText] = useState("");
  const [ocrProgress, setOcrProgress] = useState(0);
  const [ocrBusy, setOcrBusy] = useState(false);

  // 2) Mermaid Studio & ER Diagram Generator
  const [diagramSrc, setDiagramSrc] = useState(
    initialData?.text ??
      (impl === "er-diagram-gen"
        ? `erDiagram\n  USERS ||--o{ ORDERS : places\n  ORDERS ||--|{ LINE_ITEMS : contains\n  PRODUCTS ||--o{ LINE_ITEMS : referenced_in`
        : `flowchart LR\n  A[Local File Drop] --> B{File type}\n  B -->|PDF| C[pdfjs-dist + pdf-lib]\n  B -->|Image| D[Canvas / OCR Studio]\n  B -->|Data| E[SQL + JSON Workbench]`),
  );
  const [svgOut, setSvgOut] = useState("");
  const [diagramErr, setDiagramErr] = useState("");

  const [zoom, setZoom] = useState(100);
  const [length, setLength] = useState(50);
  const [ocrError, setOcrError] = useState("");
  const [targetId, setTargetId] = useState("json-formatter");
  const [presetJson, setPresetJson] = useState('{"indent":2}');

  // Extractive summarizer
  const [sumInput, setSumInput] = useState(
    initialData?.text ||
      "Local-first applications run directly inside the user's browser without transmitting files to remote servers. Modern WebAssembly, IndexedDB, and WebRTC DataChannels make zero-cloud privacy practical for everyday document work. By keeping computation on device, tools launch instantly offline and work reliably on airplanes or restricted networks.",
  );

  // P2P WebRTC Drop
  const [sdpOffer, setSdpOffer] = useState("");
  const [sdpAnswer, setSdpAnswer] = useState("");
  const [p2pStatus, setP2pStatus] = useState("Idle — create an offer on sender or paste offer on receiver");
  const pcRef = useRef<RTCPeerConnection | null>(null);
  const dcRef = useRef<RTCDataChannel | null>(null);

  useEffect(() => {
    if (impl !== "mermaid-studio" && impl !== "er-diagram-gen") return;
    let cancelled = false;
    setSvgOut("");
    setDiagramErr("");
    if (!diagramSrc.trim()) return;
    const timer = setTimeout(async () => {
      try {
        const { default: mermaid } = await import("mermaid");
        mermaid.initialize({ startOnLoad: false, securityLevel: "strict", suppressErrorRendering: true });
        const id = `mmd-${Math.random().toString(36).slice(2, 9)}`;
        const { svg } = await mermaid.render(id, diagramSrc);
        if (!cancelled) {
          setSvgOut(svg);
          setDiagramErr("");
        }
      } catch (e) {
        if (!cancelled) setDiagramErr(e instanceof Error ? e.message : "Mermaid syntax error");
      }
    }, 280);
    return () => {
      clearTimeout(timer);
      cancelled = true;
    };
  }, [impl, diagramSrc]);

  if (impl === "offline-ocr") {
    return (
      <div className="studio-columns">
        <SectionCard title="Image source">
          <div className="voice-input">
            <FileDropZone
              accept="image/*"
              label={ocrFile ? `Loaded: ${ocrFile.name}` : "Drop scanned image, receipt, or screenshot for Offline OCR"}
              hint="Powered on-device by Tesseract.js WebAssembly"
              onFiles={(f) => {
                if (!ocrBusy) {
                  setOcrFile(f[0]);
                  setOcrText("");
                  setOcrError("");
                }
              }}
            />
            {ocrError && <p role="alert">{ocrError}</p>}
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                disabled={ocrBusy || !ocrFile}
                className={BTN_PRIMARY}
                onClick={async () => {
                  if (!ocrFile) return;
                  setOcrError("");
                  setOcrText("");
                  setOcrBusy(true);
                  setOcrProgress(5);
                  try {
                    const { default: Tesseract } = await import("tesseract.js");
                    const res = await Tesseract.recognize(ocrFile, "eng", {
                      workerPath: "/local-engine/worker.min.js",
                      corePath: "/local-engine/tesseract-core-lstm.wasm.js",
                      langPath: "/local-engine",
                      logger: (m) => {
                        if (m.status === "recognizing text" && typeof m.progress === "number") {
                          setOcrProgress(Math.round(m.progress * 100));
                        }
                      },
                    });
                    if (!res.data.text.trim()) setOcrError("No readable English text found. Try a sharper image.");
                    else setOcrText(res.data.text);
                    setOcrProgress(100);
                  } catch (e) {
                    setOcrError(`OCR failed: ${e instanceof Error ? e.message : String(e)}`);
                  } finally {
                    setOcrBusy(false);
                  }
                }}
              >
                {ocrBusy ? `Recognizing (${ocrProgress}%)…` : "Extract Text Locally"}
              </button>
            </div>
            <p className="text-xs leading-relaxed text-secondary">
              Runs English LSTM OCR completely inside your browser WebAssembly worker without uploading screenshots or scans.
            </p>
          </div>
        </SectionCard>
        <SectionCard
          title="Extracted OCR Text"
          right={
            ocrText ? (
              <div className="flex gap-2">
                <CopyButton value={ocrText} />
                <DownloadButton label="TXT" onClick={() => downloadBlob(new Blob([ocrText]), "ocr.txt")} />
              </div>
            ) : null
          }
        >
          <textarea
            aria-label="Extracted OCR Text"
            value={ocrText}
            onChange={(e) => setOcrText(e.target.value)}
            placeholder="Recognized text will appear here after running Offline OCR."
            className={TEXTAREA_CLS + " min-h-[280px]"}
          />
          {ocrText && (
            <div className="mt-3">
              <PipeBar
                targets={[
                  { id: "word-counter", label: "Word Counter" },
                  { id: "local-summarizer", label: "Summarize" },
                  { id: "text-to-pdf", label: "Export PDF" },
                ]}
                onPipe={onPipe}
                getPayload={() => ({ text: ocrText })}
              />
            </div>
          )}
        </SectionCard>
      </div>
    );
  }

  if (impl === "mermaid-studio" || impl === "er-diagram-gen") {
    return (
      <div className="space-y-4">
        <div className="board-bar">
          <label className={BTN_SECONDARY}>
            Open .mmd
            <input
              type="file"
              className="hidden"
              accept=".mmd,.mermaid,.txt"
              onChange={async (e) => {
                const file = e.target.files?.[0];
                if (file) setDiagramSrc(await file.text());
              }}
            />
          </label>
          <DownloadButton label="Save source" onClick={() => downloadBlob(new Blob([diagramSrc]), meta.id + ".mmd")} />
          <CopyButton value={diagramSrc} />
          <button className="ml-auto" disabled={zoom <= 50} onClick={() => setZoom(zoom - 25)}>
            −
          </button>
          <button onClick={() => setZoom(100)}>{zoom}%</button>
          <button disabled={zoom >= 400} onClick={() => setZoom(zoom + 25)}>
            +
          </button>
        </div>
        <div className="editor-pair">
          <SectionCard title={impl === "er-diagram-gen" ? "Schema / ER Diagram Source" : "Mermaid Diagram Source"}>
            <textarea
              value={diagramSrc}
              onChange={(e) => setDiagramSrc(e.target.value)}
              className={TEXTAREA_CLS + " min-h-[360px]"}
            />
          </SectionCard>
          <SectionCard
            title="Live SVG Render"
            right={
              svgOut ? (
                <DownloadButton
                  label="Export .svg"
                  onClick={() => downloadBlob(new Blob([svgOut], { type: "image/svg+xml" }), `${meta.id}.svg`)}
                />
              ) : null
            }
          >
            {diagramErr ? (
              <div className="editor-surface font-mono" role="alert">
                {diagramErr}
              </div>
            ) : (
              <div className="editor-surface overflow-auto rounded-xl bg-white p-3 text-slate-600">
                <div
                  className="diagram-preview"
                  style={{ width: zoom + "%" }}
                  dangerouslySetInnerHTML={{ __html: svgOut }}
                />
                {!svgOut && (diagramSrc.trim() ? "Rendering…" : "Enter diagram source to preview.")}
              </div>
            )}
          </SectionCard>
        </div>
      </div>
    );
  }

  if (impl === "whiteboard-sketchpad") return <Whiteboard />;

  if (impl === "local-summarizer") {
    const sentences = sumInput.split(/(?<=[.!?])\s+/).filter((s) => s.trim().length > 0);
    const freq = new Map<string, number>();
    for (const w of sumInput.toLowerCase().match(/\p{L}[\p{L}\p{M}]{2,}/gu) ?? []) {
      freq.set(w, (freq.get(w) || 0) + 1);
    }
    const scored = sentences
      .map((s, idx) => {
        const score = (s.toLowerCase().match(/\p{L}[\p{L}\p{M}]{2,}/gu) ?? []).reduce(
          (acc, w) => acc + (freq.get(w) || 0),
          0,
        );
        return { s, idx, score };
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, Math.max(1, Math.ceil((sentences.length * length) / 100)))
      .sort((a, b) => a.idx - b.idx)
      .map((x) => x.s);
    const summary = scored.join(" ");
    const topKeywords = [...freq.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
      .map(([w]) => w);
    return (
      <div className="space-y-4">
        <div className="editor-pair">
          <SectionCard
            title="Source text"
            right={
              <label className="text-xs">
                Keep {length}%{" "}
                <input
                  type="range"
                  min="10"
                  max="100"
                  step="10"
                  value={length}
                  onChange={(e) => setLength(+e.target.value)}
                />
              </label>
            }
          >
            <textarea value={sumInput} onChange={(e) => setSumInput(e.target.value)} className={TEXTAREA_CLS} />
          </SectionCard>
          <SectionCard title="Key sentences" right={<CopyButton value={summary} />}>
            <textarea aria-label="Summary" className={TEXTAREA_CLS} readOnly value={summary} />
          </SectionCard>
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {topKeywords.map((k) => (
            <span
              key={k}
              className="rounded-md bg-[var(--ios-blue)]/10 px-2 py-0.5 text-[11px] font-medium text-[var(--ios-blue)]"
            >
              #{k}
            </span>
          ))}
        </div>
      </div>
    );
  }

  if (impl === "ai-background-cutout" || impl === "smart-upscaler") {
    return <ImageStudio cutout={impl === "ai-background-cutout"} file={initialData?.files?.[0]} />;
  }

  if (impl === "preset-url-builder") {
    const shareUrl = `${window.location.origin}${window.location.pathname}#tool=${encodeURIComponent(targetId)}&preset=${encodeURIComponent(presetJson)}`;
    return (
      <div className="studio-columns">
        <SectionCard title="Tool & preset parameters">
          <div className="space-y-3.5">
            <label className="block">
              <span className="mb-1 block text-[11.5px] font-medium text-muted-foreground">Target Tool ID</span>
              <input value={targetId} onChange={(e) => setTargetId(e.target.value)} className={INPUT_CLS} />
            </label>
            <label className="block">
              <span className="mb-1 block text-[11.5px] font-medium text-muted-foreground">Preset JSON</span>
              <textarea
                value={presetJson}
                onChange={(e) => setPresetJson(e.target.value)}
                className={TEXTAREA_CLS + " min-h-[140px]"}
              />
            </label>
          </div>
        </SectionCard>
        <SectionCard title="Shareable Deep-Link Preset URL" right={<CopyButton value={shareUrl} />}>
          <textarea readOnly value={shareUrl} className={TEXTAREA_CLS + " min-h-[180px]"} />
        </SectionCard>
      </div>
    );
  }

  // P2P WebRTC DataChannel File Drop
  return (
    <div className="space-y-4">
      <StatTile label="WebRTC Session Status" value={p2pStatus} />
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          className={BTN_PRIMARY}
          onClick={async () => {
            const pc = new RTCPeerConnection();
            pcRef.current = pc;
            const dc = pc.createDataChannel("dropmill-p2p");
            dcRef.current = dc;
            dc.onopen = () => setP2pStatus("Connected — Peer-to-Peer DataChannel Ready");
            const offer = await pc.createOffer();
            await pc.setLocalDescription(offer);
            setTimeout(() => setSdpOffer(JSON.stringify(pc.localDescription)), 200);
            setP2pStatus("Offer generated — share SDP Offer with peer and paste their Answer below");
          }}
        >
          1. Create WebRTC Sender Offer
        </button>
        <button
          type="button"
          className={BTN_SECONDARY}
          onClick={async () => {
            if (!pcRef.current || !sdpAnswer.trim()) return;
            await pcRef.current.setRemoteDescription(JSON.parse(sdpAnswer));
            setP2pStatus("Remote SDP Answer applied");
          }}
        >
          2. Connect With Peer Answer
        </button>
      </div>
      <div className="editor-pair">
        <SectionCard title="Local SDP Offer" right={sdpOffer ? <CopyButton value={sdpOffer} /> : null}>
          <textarea
            value={sdpOffer}
            onChange={(e) => setSdpOffer(e.target.value)}
            className={TEXTAREA_CLS}
            placeholder="Generated offer SDP appears here…"
          />
        </SectionCard>
        <SectionCard title="Remote SDP Answer">
          <textarea
            value={sdpAnswer}
            onChange={(e) => setSdpAnswer(e.target.value)}
            className={TEXTAREA_CLS}
            placeholder="Paste peer answer SDP here…"
          />
        </SectionCard>
      </div>
    </div>
  );
}
