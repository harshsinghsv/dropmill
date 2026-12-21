import { useEffect, useRef, useState } from "react";
import type { ToolComponentProps } from "@/engines/types";
import { BTN_PRIMARY, BTN_SECONDARY, createSampleImageFile, DownloadButton, downloadBlob, FileDropZone, INPUT_CLS, PipeBar, RANGE_CLS, SectionCard } from "./ui";

interface AnnotationRect {
  kind: "box" | "redact";
  x: number;
  y: number;
  w: number;
  h: number;
}

const BG_PRESETS = [
  { id: "ocean", label: "Ocean", c1: "#0A84FF", c2: "#5E5CE6" },
  { id: "sunset", label: "Sunset", c1: "#FF5E62", c2: "#FF9966" },
  { id: "emerald", label: "Emerald", c1: "#11998E", c2: "#38EF7D" },
  { id: "plum", label: "Plum", c1: "#7F00FF", c2: "#E100FF" },
  { id: "carbon", label: "Carbon", c1: "#1c1c1e", c2: "#2c2c2e" },
  { id: "transparent", label: "None", c1: "", c2: "" },
] as const;

export function ScreenshotSocialStudio({ meta, initialData, onPipe }: ToolComponentProps) {
  const preset = (meta.preset ?? {}) as Record<string, string | number>;
  const [files, setFiles] = useState<File[]>(initialData?.files ?? []);
  const [imgEl, setImgEl] = useState<HTMLImageElement | null>(null);
  const [bgId, setBgId] = useState("ocean");
  const [padding, setPadding] = useState(56);
  const [radius, setRadius] = useState(16);
  const [shadow, setShadow] = useState(32);
  const [chrome, setChrome] = useState<"none" | "mac-dark" | "mac-light">("mac-dark");
  const [caption, setCaption] = useState("");
  const [aspectMode, setAspectMode] = useState<"auto" | "16:9" | "og" | "square">(
    preset.width === 1200 && preset.height === 630
      ? "og"
      : preset.width === 1080 && preset.height === 1080
      ? "square"
      : preset.width === 1280 && preset.height === 720
      ? "16:9"
      : "auto"
  );
  const [annotTool, setAnnotTool] = useState<"none" | "box" | "redact">("none");
  const [annotations, setAnnotations] = useState<AnnotationRect[]>([]);
  const [copiedImg, setCopiedImg] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const dragStartRef = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    if (!files.length) return;
    const url = URL.createObjectURL(files[0]);
    const im = new Image();
    im.onload = () => {
      setImgEl(im);
      setAnnotations([]);
    };
    im.src = url;
    return () => URL.revokeObjectURL(url);
  }, [files]);

  const drawComposition = () => {
    const canvas = canvasRef.current;
    if (!canvas || !imgEl) return;

    const imgW = imgEl.naturalWidth;
    const imgH = imgEl.naturalHeight;
    const barH = chrome === "none" ? 0 : Math.max(32, Math.round(imgW * 0.032));
    const capH = caption.trim() ? 48 : 0;

    let outW = imgW + padding * 2;
    let outH = imgH + barH + padding * 2 + capH;

    if (aspectMode === "16:9") {
      const targetRatio = 16 / 9;
      if (outW / outH < targetRatio) outW = Math.round(outH * targetRatio);
      else outH = Math.round(outW / targetRatio);
    } else if (aspectMode === "og") {
      const targetRatio = 1200 / 630;
      if (outW / outH < targetRatio) outW = Math.round(outH * targetRatio);
      else outH = Math.round(outW / targetRatio);
    } else if (aspectMode === "square") {
      const side = Math.max(outW, outH);
      outW = side;
      outH = side;
    }

    canvas.width = outW;
    canvas.height = outH;
    const ctx = canvas.getContext("2d")!;
    ctx.clearRect(0, 0, outW, outH);

    // 1. Background
    const bg = BG_PRESETS.find((b) => b.id === bgId) ?? BG_PRESETS[0];
    if (bg.id !== "transparent") {
      const grad = ctx.createLinearGradient(0, 0, outW, outH);
      grad.addColorStop(0, bg.c1);
      grad.addColorStop(1, bg.c2);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, outW, outH);
    }

    const cardW = imgW;
    const cardH = imgH + barH;
    const cardX = Math.round((outW - cardW) / 2);
    const cardY = Math.round((outH - capH - cardH) / 2) + (capH ? 12 : 0);

    // 2. Drop Shadow
    ctx.save();
    if (shadow > 0) {
      ctx.shadowColor = "rgba(0, 0, 0, 0.48)";
      ctx.shadowBlur = shadow * 1.6;
      ctx.shadowOffsetY = Math.round(shadow * 0.45);
    }
    ctx.beginPath();
    ctx.roundRect(cardX, cardY, cardW, cardH, radius);
    ctx.fillStyle = chrome === "mac-light" ? "#f4f4f5" : "#18181b";
    ctx.fill();
    ctx.restore();

    // 3. Clip rounded card
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(cardX, cardY, cardW, cardH, radius);
    ctx.clip();

    // 4. macOS Window Bar
    if (chrome !== "none") {
      ctx.fillStyle = chrome === "mac-dark" ? "#202124" : "#e4e4e7";
      ctx.fillRect(cardX, cardY, cardW, barH);
      const r = Math.max(5, Math.round(barH * 0.17));
      const cy = cardY + barH / 2;
      const dots = ["#ff5f56", "#ffbd2e", "#27c93f"];
      dots.forEach((col, i) => {
        ctx.beginPath();
        ctx.arc(cardX + r * 2.4 + i * r * 3.1, cy, r, 0, Math.PI * 2);
        ctx.fillStyle = col;
        ctx.fill();
      });
    }

    // 5. Screenshot image
    ctx.drawImage(imgEl, cardX, cardY + barH, imgW, imgH);

    // 6. Annotations (stored relative to image bounds 0..1)
    for (const a of annotations) {
      const rx = cardX + a.x * imgW;
      const ry = cardY + barH + a.y * imgH;
      const rw = a.w * imgW;
      const rh = a.h * imgH;
      if (a.kind === "redact") {
        ctx.fillStyle = "rgba(15, 23, 42, 0.92)";
        ctx.fillRect(rx, ry, rw, rh);
      } else {
        ctx.strokeStyle = "#FF3B30";
        ctx.lineWidth = Math.max(4, Math.round(imgW * 0.005));
        ctx.strokeRect(rx, ry, rw, rh);
      }
    }
    ctx.restore();

    // 7. Caption text
    if (caption.trim()) {
      ctx.font = `600 ${Math.max(20, Math.round(outW * 0.024))}px Inter, system-ui, sans-serif`;
      ctx.fillStyle = bgId === "transparent" ? "#ffffff" : "#ffffff";
      ctx.textAlign = "center";
      ctx.fillText(caption.trim(), outW / 2, outH - Math.max(20, padding * 0.45));
    }
  };

  useEffect(() => {
    drawComposition();
  });

  const toRel = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const c = canvasRef.current;
    if (!c || !imgEl) return { x: 0, y: 0 };
    const rect = c.getBoundingClientRect();
    const imgW = imgEl.naturalWidth;
    const imgH = imgEl.naturalHeight;
    const barH = chrome === "none" ? 0 : Math.max(32, Math.round(imgW * 0.032));
    const capH = caption.trim() ? 48 : 0;
    const cardX = Math.round((c.width - imgW) / 2);
    const cardY = Math.round((c.height - capH - (imgH + barH)) / 2) + (capH ? 12 : 0);
    const px = ((e.clientX - rect.left) / rect.width) * c.width;
    const py = ((e.clientY - rect.top) / rect.height) * c.height;
    return {
      x: Math.max(0, Math.min(1, (px - cardX) / imgW)),
      y: Math.max(0, Math.min(1, (py - (cardY + barH)) / imgH)),
    };
  };

  const exportPng = async (copyOnly = false) => {
    const c = canvasRef.current;
    if (!c) return;
    const blob = await new Promise<Blob | null>((res) => c.toBlob(res, "image/png"));
    if (!blob) return;
    if (copyOnly) {
      try {
        await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
        setCopiedImg(true);
        setTimeout(() => setCopiedImg(false), 1500);
      } catch {
        downloadBlob(blob, `${meta.id}.png`);
      }
      return;
    }
    downloadBlob(blob, `${meta.id}-framed.png`);
  };

  return (
    <div className="space-y-4">
      <div className="studio-columns">
        <SectionCard
          title="Screenshot & frame controls"
          right={
            !files.length ? (
              <button
                type="button"
                onClick={() => createSampleImageFile("sample-screenshot.png").then((f) => setFiles([f]))}
                className={BTN_SECONDARY}
              >
                Try Sample Screenshot
              </button>
            ) : null
          }
        >
          <div className="voice-input">
            <FileDropZone
              accept="image/*"
              label={files.length ? `${files[0].name} (${imgEl?.naturalWidth ?? 0}×${imgEl?.naturalHeight ?? 0})` : "Drop a screenshot to frame, style & annotate"}
              hint="macOS chrome, gradients, shadows, rounded corners, highlights & redaction boxes"
              onFiles={(f) => setFiles(f)}
            />

            <div>
              <div className="mb-1.5 text-[12px] font-medium text-muted-foreground">Backdrop Theme</div>
              <div className="flex flex-wrap gap-2">
                {BG_PRESETS.map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => setBgId(b.id)}
                    className={`inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-[11.5px] font-medium border cursor-pointer ${
                      bgId === b.id ? "border-[var(--ios-blue)] bg-[var(--ios-blue)]/10 text-foreground" : "border-black/10 dark:border-white/10 text-secondary"
                    }`}
                  >
                    <span
                      className={`size-3.5 rounded-full border border-black/15 ${b.id === "transparent" ? "checkerboard" : ""}`}
                      style={b.c1 ? { background: `linear-gradient(135deg, ${b.c1}, ${b.c2})` } : undefined}
                    />
                    {b.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 @md:grid-cols-3 gap-3">
              <label className="block text-[12px] font-medium text-foreground">
                Padding ({padding}px)
                <input type="range" min={0} max={120} value={padding} onChange={(e) => setPadding(Number(e.target.value))} className={RANGE_CLS + " mt-1 block"} />
              </label>
              <label className="block text-[12px] font-medium text-foreground">
                Corner ({radius}px)
                <input type="range" min={0} max={36} value={radius} onChange={(e) => setRadius(Number(e.target.value))} className={RANGE_CLS + " mt-1 block"} />
              </label>
              <label className="block text-[12px] font-medium text-foreground">
                Shadow ({shadow}px)
                <input type="range" min={0} max={64} value={shadow} onChange={(e) => setShadow(Number(e.target.value))} className={RANGE_CLS + " mt-1 block"} />
              </label>
            </div>

            <div>
              <div className="mb-1.5 text-[12px] font-medium text-muted-foreground">Window Frame & Aspect</div>
              <div className="flex flex-wrap gap-1.5">
                {(["mac-dark", "mac-light", "none"] as const).map((m) => (
                  <button key={m} type="button" onClick={() => setChrome(m)} className={chrome === m ? BTN_PRIMARY : BTN_SECONDARY}>
                    {m === "mac-dark" ? "macOS Dark" : m === "mac-light" ? "macOS Light" : "No Bar"}
                  </button>
                ))}
                {(["auto", "16:9", "og", "square"] as const).map((ar) => (
                  <button key={ar} type="button" onClick={() => setAspectMode(ar)} className={aspectMode === ar ? BTN_PRIMARY : BTN_SECONDARY}>
                    {ar === "auto" ? "Auto" : ar === "og" ? "OG 1200×630" : ar === "square" ? "1:1" : "16:9"}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="mb-1.5 text-[12px] font-medium text-muted-foreground">Canvas Annotations (Drag on preview)</div>
              <div className="flex flex-wrap gap-1.5">
                <button type="button" onClick={() => setAnnotTool("none")} className={annotTool === "none" ? BTN_PRIMARY : BTN_SECONDARY}>Pan/View</button>
                <button type="button" onClick={() => setAnnotTool("box")} className={annotTool === "box" ? BTN_PRIMARY : BTN_SECONDARY}>Red Highlight</button>
                <button type="button" onClick={() => setAnnotTool("redact")} className={annotTool === "redact" ? BTN_PRIMARY : BTN_SECONDARY}>Redact Box</button>
                {annotations.length > 0 && (
                  <button type="button" onClick={() => setAnnotations((a) => a.slice(0, -1))} className={BTN_SECONDARY}>Undo</button>
                )}
              </div>
            </div>

            <label className="block text-[12px] font-medium text-muted-foreground">
              Footer Caption (Optional)
              <input value={caption} onChange={(e) => setCaption(e.target.value)} placeholder="Add callout caption below frame…" className={INPUT_CLS + " mt-1.5"} />
            </label>
          </div>
        </SectionCard>

        <SectionCard
          title="Live Framed Composition"
          right={
            imgEl ? (
              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={() => exportPng(true)} className={BTN_SECONDARY}>
                  {copiedImg ? "Copied PNG" : "Copy PNG"}
                </button>
                <DownloadButton label="Download PNG" onClick={() => exportPng(false)} />
              </div>
            ) : null
          }
        >
          {imgEl ? (
            <div className="checkerboard flex flex-1 min-h-[320px] items-center justify-center overflow-hidden rounded-xl border border-black/10 dark:border-white/10 p-2">
              <canvas
                ref={canvasRef}
                onPointerDown={(e) => {
                  if (annotTool === "none") return;
                  dragStartRef.current = toRel(e);
                }}
                onPointerUp={(e) => {
                  if (annotTool === "none" || !dragStartRef.current) return;
                  const s = dragStartRef.current;
                  const end = toRel(e);
                  dragStartRef.current = null;
                  const w = Math.abs(end.x - s.x);
                  const h = Math.abs(end.y - s.y);
                  if (w > 0.01 && h > 0.01) {
                    setAnnotations((prev) => [...prev, { kind: annotTool, x: Math.min(s.x, end.x), y: Math.min(s.y, end.y), w, h }]);
                  }
                }}
                className={`max-h-[440px] w-full rounded-lg object-contain ${annotTool !== "none" ? "cursor-crosshair" : ""}`}
              />
            </div>
          ) : (
            <div className="editor-surface flex flex-1 min-h-[320px] items-center justify-center p-6 text-center text-[13px] text-secondary">
              Drop a screenshot on the left (or click Try Sample Screenshot) to frame, annotate & export PNG.
            </div>
          )}
        </SectionCard>
      </div>

      <PipeBar
        targets={[
          { id: "offline-ocr", label: "Extract Text (OCR)" },
          { id: "images-to-pdf", label: "Export to PDF" },
        ]}
        onPipe={onPipe}
        getPayload={() => ({ files })}
      />
    </div>
  );
}
