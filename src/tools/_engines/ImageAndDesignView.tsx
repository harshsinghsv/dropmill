import DOMPurify from "dompurify";
import { Barcode, QrReader } from "./CodeStudio";
import { useEffect, useRef, useState } from "react";
import QRCode from "qrcode";
import { zipSync } from "fflate";
import { encodeAnimatedGif } from "@/engines/gif-encoder";
import type { ToolComponentProps } from "@/engines/types";
import { ScreenshotSocialStudio } from "./ScreenshotSocialStudio";
import {
  BTN_PRIMARY,
  BTN_SECONDARY,
  CopyButton,
  createSampleImageFile,
  DownloadButton,
  downloadBlob,
  FileDropZone,
  INPUT_CLS,
  PipeBar,
  RANGE_CLS,
  SectionCard,
  StatTile,
  TEXTAREA_CLS,
} from "./ui";

function hexToRgb(hex: string): [number, number, number] {
  const c = hex.replace("#", "");
  const full =
    c.length === 3
      ? c
          .split("")
          .map((x) => x + x)
          .join("")
      : c.padEnd(6, "0");
  return [
    parseInt(full.slice(0, 2), 16) || 0,
    parseInt(full.slice(2, 4), 16) || 0,
    parseInt(full.slice(4, 6), 16) || 0,
  ];
}

function relLuminance([r, g, b]: [number, number, number]): number {
  const f = (v: number) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
}

export function ImageAndDesignView(props: ToolComponentProps) {
  const { meta, initialData, onPipe } = props;
  const impl = meta.impl;
  const preset = (meta.preset ?? {}) as Record<string, string | number | boolean>;

  if (impl === "screenshot-studio" || impl === "social-image") {
    return <ScreenshotSocialStudio {...props} />;
  }

  const [files, setFiles] = useState<File[]>(initialData?.files ?? []);
  const [imgSrc, setImgSrc] = useState<string>("");
  const [dims, setDims] = useState<{ w: number; h: number }>({ w: 0, h: 0 });
  const [quality, setQuality] = useState(0.84);
  const [format, setFormat] = useState<"image/webp" | "image/png" | "image/jpeg">(
    String(preset.format || preset.to || "").includes("webp")
      ? "image/webp"
      : String(preset.format || preset.to || "").includes("jpg") ||
          String(preset.format || preset.to || "").includes("jpeg")
        ? "image/jpeg"
        : impl === "image-compress"
          ? "image/webp"
          : "image/png",
  );
  const [targetW, setTargetW] = useState<number>(Number(preset.width || 1200));
  const [brightness, setBrightness] = useState(100);
  const [contrast, setContrast] = useState(100);
  const [saturate, setSaturate] = useState(100);
  const [blurPx, setBlurPx] = useState(meta.id.includes("blur") ? 6 : 0);
  const [grayscale, setGrayscale] = useState(meta.id.includes("grayscale") ? 100 : 0);
  const [sepia, setSepia] = useState(meta.id.includes("sepia") ? 100 : 0);
  const [rotateDeg, setRotateDeg] = useState(0);
  const [flipX, setFlipX] = useState(false);
  const [bgTolerance, setBgTolerance] = useState(38);
  const [cutoutUrl, setCutoutUrl] = useState("");
  const [splitCols, setSplitCols] = useState(3);
  const [splitRows, setSplitRows] = useState(3);
  const [redactRects, setRedactRects] = useState<{ x: number; y: number; w: number; h: number }[]>([]);
  const [watermarkText, setWatermarkText] = useState("DROPMILL LOCAL");
  const [asciiArt, setAsciiArt] = useState("");
  const [palette, setPalette] = useState<string[]>(["#0A84FF", "#30D158", "#FF9F0A", "#BF5AF2", "#FF375F"]);
  const [processedBlob, setProcessedBlob] = useState<Blob | null>(null);
  const [busy, setBusy] = useState(false);

  // QR / Barcode
  const [qrText, setQrText] = useState(initialData?.text || "https://dropmill.local");
  const [qrDataUrl, setQrDataUrl] = useState("");

  // Color & CSS & Gradient
  const [fgHex, setFgHex] = useState("#0f172a");
  const [bgHex, setBgHex] = useState("#ffffff");
  const [gradStart, setGradStart] = useState("#0A84FF");
  const [gradEnd, setGradEnd] = useState("#BF5AF2");
  const [gradAngle, setGradAngle] = useState(135);
  const [shadowBlur, setShadowBlur] = useState(28);
  const [shadowY, setShadowY] = useState(14);
  const [svgInput, setSvgInput] = useState(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><rect width="120" height="120" rx="28" fill="#0A84FF"/><circle cx="60" cy="60" r="30" fill="#ffffff"/></svg>`,
  );
  const [codeSnippet, setCodeSnippet] = useState(
    `function dropmill(local: boolean) {\n  return local ? "100% Private" : "Never";\n}`,
  );

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const redactStartRef = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    if (!files.length) return;
    const url = URL.createObjectURL(files[0]);
    setImgSrc(url);
    setRedactRects([]);
    setProcessedBlob(null);
    const img = new Image();
    img.onload = () => {
      setDims({ w: img.naturalWidth, h: img.naturalHeight });
      if (!preset.width) setTargetW(img.naturalWidth);
      extractImageInfo(img);
    };
    img.src = url;
    return () => URL.revokeObjectURL(url);
  }, [files]);

  // Live chroma-key transparency preview for background-remover
  useEffect(() => {
    if (impl !== "background-remover" || !imgSrc) return;
    let cancelled = false;
    const im = new Image();
    im.onload = () => {
      if (cancelled) return;
      const c = document.createElement("canvas");
      c.width = im.naturalWidth;
      c.height = im.naturalHeight;
      const ctx = c.getContext("2d")!;
      ctx.drawImage(im, 0, 0);
      const imgData = ctx.getImageData(0, 0, c.width, c.height);
      const d = imgData.data;
      const r0 = d[0],
        g0 = d[1],
        b0 = d[2];
      for (let i = 0; i < d.length; i += 4) {
        const dist = Math.hypot(d[i] - r0, d[i + 1] - g0, d[i + 2] - b0);
        if (dist < bgTolerance) d[i + 3] = 0;
      }
      ctx.putImageData(imgData, 0, 0);
      c.toBlob((blob) => {
        if (blob && !cancelled) {
          setProcessedBlob(blob);
          setCutoutUrl(URL.createObjectURL(blob));
        }
      }, "image/png");
    };
    im.src = imgSrc;
    return () => {
      cancelled = true;
    };
  }, [impl, imgSrc, bgTolerance]);

  const extractImageInfo = (img: HTMLImageElement) => {
    const c = document.createElement("canvas");
    c.width = 48;
    c.height = 48;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    ctx.drawImage(img, 0, 0, 48, 48);
    const data = ctx.getImageData(0, 0, 48, 48).data;
    const buckets = new Map<string, number>();
    for (let i = 0; i < data.length; i += 16) {
      const r = Math.round(data[i] / 32) * 32;
      const g = Math.round(data[i + 1] / 32) * 32;
      const b = Math.round(data[i + 2] / 32) * 32;
      const hex = `#${[r, g, b].map((v) => Math.min(255, v).toString(16).padStart(2, "0")).join("")}`;
      buckets.set(hex, (buckets.get(hex) || 0) + 1);
    }
    const top = [...buckets.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([h]) => h);
    if (top.length) setPalette(top);

    const chars = " .:-=+*#%@";
    let ascii = "";
    for (let y = 0; y < 32; y += 2) {
      for (let x = 0; x < 48; x++) {
        const p = (y * 48 + x) * 4;
        const luma = (data[p] + data[p + 1] + data[p + 2]) / 3;
        ascii += chars[Math.min(chars.length - 1, Math.floor((luma / 255) * chars.length))];
      }
      ascii += "\n";
    }
    setAsciiArt(ascii);
  };

  useEffect(() => {
    if (impl === "qr-generator") {
      QRCode.toDataURL(qrText || "dropmill", { width: 280, margin: 2 })
        .then(setQrDataUrl)
        .catch(() => {});
    }
  }, [impl, qrText]);

  const renderCanvasAndExport = async (downloadName?: string) => {
    if (!imgSrc) return;
    setBusy(true);
    try {
      const img = new Image();
      await new Promise<void>((res, rej) => {
        img.onload = () => res();
        img.onerror = () => rej();
        img.src = imgSrc;
      });
      const w = Math.max(16, Math.min(4096, targetW || img.naturalWidth));
      const h = Math.round((w * img.naturalHeight) / img.naturalWidth);
      const c = canvasRef.current || document.createElement("canvas");
      const rad = (rotateDeg * Math.PI) / 180;
      const swap = rotateDeg % 180 !== 0;
      c.width = swap ? h : w;
      c.height = swap ? w : h;
      const ctx = c.getContext("2d")!;
      ctx.save();
      ctx.filter = `brightness(${brightness}%) contrast(${contrast}%) saturate(${saturate}%) blur(${blurPx}px) grayscale(${grayscale}%) sepia(${sepia}%)`;
      ctx.translate(c.width / 2, c.height / 2);
      ctx.rotate(rad);
      if (flipX) ctx.scale(-1, 1);
      ctx.drawImage(img, -w / 2, -h / 2, w, h);
      ctx.restore();

      for (const rr of redactRects) {
        ctx.fillStyle = "#09090b";
        ctx.fillRect(rr.x * c.width, rr.y * c.height, rr.w * c.width, rr.h * c.height);
      }

      if (impl === "image-watermark" || impl === "image-caption") {
        ctx.font = `bold ${Math.max(18, Math.round(c.width / 24))}px Inter, sans-serif`;
        ctx.fillStyle = "rgba(255,255,255,0.85)";
        ctx.strokeStyle = "rgba(0,0,0,0.6)";
        ctx.lineWidth = 3;
        ctx.textAlign = "center";
        ctx.strokeText(watermarkText, c.width / 2, c.height - 28);
        ctx.fillText(watermarkText, c.width / 2, c.height - 28);
      }

      const blob = await new Promise<Blob>((res) => c.toBlob((b) => res(b!), format, quality));
      setProcessedBlob(blob);
      if (downloadName) {
        const ext = format.split("/")[1].replace("jpeg", "jpg");
        downloadBlob(blob, `${downloadName}.${ext}`);
      }
    } finally {
      setBusy(false);
    }
  };

  if (impl === "qr-scanner") return <QrReader file={files[0]} />;
  if (impl === "qr-generator") {
    return (
      <div className="studio-columns">
        <SectionCard title="QR Payload (URL, Wi-Fi, Text, vCard)">
          <textarea
            value={qrText}
            onChange={(e) => setQrText(e.target.value)}
            className={TEXTAREA_CLS + " min-h-[260px]"}
          />
        </SectionCard>
        <SectionCard
          title="Generated QR Code (Client-Side PNG)"
          right={
            qrDataUrl ? (
              <DownloadButton
                label="Download PNG"
                onClick={() =>
                  fetch(qrDataUrl)
                    .then((r) => r.blob())
                    .then((b) => downloadBlob(b, "dropmill-qr.png"))
                }
              />
            ) : null
          }
        >
          <div className="flex flex-1 min-h-[260px] items-center justify-center">
            {qrDataUrl ? (
              <img
                src={qrDataUrl}
                alt="QR Code"
                className="w-56 h-56 rounded-2xl border border-black/10 bg-white p-2.5"
              />
            ) : (
              <p className="text-sm text-secondary">Enter text on the left to generate a QR code.</p>
            )}
          </div>
        </SectionCard>
      </div>
    );
  }

  if (impl === "barcode-generator") return <Barcode format={String(preset.format || "")} initial={initialData?.text} />;

  if (impl === "color-tools" || impl === "contrast-checker" || impl === "color-blindness-simulator") {
    const lum1 = relLuminance(hexToRgb(fgHex));
    const lum2 = relLuminance(hexToRgb(bgHex));
    const ratio = (Math.max(lum1, lum2) + 0.05) / (Math.min(lum1, lum2) + 0.05);
    return (
      <div className="studio-columns">
        <SectionCard title="Color pair">
          <div className="space-y-4">
            <label className="block">
              <span className="mb-1.5 block text-[12px] font-medium text-muted-foreground">Foreground Color</span>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={fgHex}
                  onChange={(e) => setFgHex(e.target.value)}
                  className="h-10 w-16 cursor-pointer rounded-lg"
                />
                <input value={fgHex} onChange={(e) => setFgHex(e.target.value)} className={INPUT_CLS + " font-mono"} />
              </div>
            </label>
            <label className="block">
              <span className="mb-1.5 block text-[12px] font-medium text-muted-foreground">Background Color</span>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={bgHex}
                  onChange={(e) => setBgHex(e.target.value)}
                  className="h-10 w-16 cursor-pointer rounded-lg"
                />
                <input value={bgHex} onChange={(e) => setBgHex(e.target.value)} className={INPUT_CLS + " font-mono"} />
              </div>
            </label>
            <div className="grid grid-cols-1 @md:grid-cols-3 gap-2.5">
              <StatTile label="Contrast Ratio" value={`${ratio.toFixed(2)} : 1`} />
              <StatTile label="WCAG AA (4.5:1)" value={ratio >= 4.5 ? "Pass" : "Fail"} />
              <StatTile label="WCAG AAA (7.0:1)" value={ratio >= 7 ? "Pass" : "Fail"} />
            </div>
          </div>
        </SectionCard>
        <SectionCard title="Live Accessibility Preview">
          <div
            className="flex flex-1 min-h-[260px] flex-col items-center justify-center rounded-xl p-6 text-center"
            style={{ backgroundColor: bgHex, color: fgHex }}
          >
            <div className="text-2xl font-bold">The quick brown fox jumps</div>
            <div className="mt-2 text-sm">WCAG Contrast Ratio {ratio.toFixed(2)}:1</div>
          </div>
        </SectionCard>
      </div>
    );
  }

  if (
    impl === "css-generator" ||
    impl === "css-shadow" ||
    impl === "gradient-generator" ||
    impl === "pattern-generator"
  ) {
    const isGrad = impl === "gradient-generator" || impl === "pattern-generator";
    const cssRule = isGrad
      ? `background: linear-gradient(${gradAngle}deg, ${gradStart}, ${gradEnd});`
      : `box-shadow: 0 ${shadowY}px ${shadowBlur}px -4px rgba(0, 0, 0, 0.28);\nbackdrop-filter: blur(16px);`;
    return (
      <div className="studio-columns">
        <SectionCard title="Parameters">
          <div className="space-y-4">
            <div className="grid grid-cols-1 @md:grid-cols-2 gap-3">
              <label className="block">
                <span className="mb-1.5 block text-[12px] font-medium text-muted-foreground">Start / Accent</span>
                <input
                  type="color"
                  value={gradStart}
                  onChange={(e) => setGradStart(e.target.value)}
                  className="h-10 w-full cursor-pointer rounded-lg"
                />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-[12px] font-medium text-muted-foreground">End / Depth</span>
                <input
                  type="color"
                  value={gradEnd}
                  onChange={(e) => setGradEnd(e.target.value)}
                  className="h-10 w-full cursor-pointer rounded-lg"
                />
              </label>
            </div>
            <label className="block text-[12.5px] font-medium text-foreground">
              {isGrad ? `Angle (${gradAngle}°)` : `Shadow Blur (${shadowBlur}px)`}
              <input
                type="range"
                min={0}
                max={isGrad ? 360 : 80}
                value={isGrad ? gradAngle : shadowBlur}
                onChange={(e) => (isGrad ? setGradAngle(Number(e.target.value)) : setShadowBlur(Number(e.target.value)))}
                className={RANGE_CLS + " mt-1.5 block"}
              />
            </label>
            {!isGrad && (
              <label className="block text-[12.5px] font-medium text-foreground">
                Vertical Offset ({shadowY}px)
                <input
                  type="range"
                  min={0}
                  max={48}
                  value={shadowY}
                  onChange={(e) => setShadowY(Number(e.target.value))}
                  className={RANGE_CLS + " mt-1.5 block"}
                />
              </label>
            )}
            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <span className="text-[12px] font-medium text-muted-foreground">CSS Output</span>
                <CopyButton value={cssRule} />
              </div>
              <textarea readOnly value={cssRule} className={TEXTAREA_CLS + " min-h-[100px]"} />
            </div>
          </div>
        </SectionCard>
        <SectionCard title="Live Preview">
          <div
            className="flex flex-1 min-h-[260px] items-center justify-center rounded-2xl border border-black/10 dark:border-white/10"
            style={isGrad ? { background: `linear-gradient(${gradAngle}deg, ${gradStart}, ${gradEnd})` } : undefined}
          >
            {!isGrad && (
              <div
                className="h-28 w-52 rounded-2xl bg-white dark:bg-zinc-900 flex items-center justify-center font-semibold text-sm"
                style={{ boxShadow: `0 ${shadowY}px ${shadowBlur}px -4px rgba(0,0,0,0.3)` }}
              >
                Dropmill Surface
              </div>
            )}
          </div>
        </SectionCard>
      </div>
    );
  }

  if (impl === "svg-tools") {
    return (
      <div className="editor-pair">
        <SectionCard title="SVG Code" right={<CopyButton value={svgInput} />}>
          <textarea value={svgInput} onChange={(e) => setSvgInput(e.target.value)} className={TEXTAREA_CLS} />
        </SectionCard>
        <SectionCard
          title="Live SVG Render"
          right={
            <DownloadButton
              label="Export SVG"
              onClick={() => downloadBlob(new Blob([svgInput], { type: "image/svg+xml" }), "graphic.svg")}
            />
          }
        >
          <div
            className="editor-surface flex items-center justify-center rounded-xl bg-white/80 p-4"
            dangerouslySetInnerHTML={{
              __html: DOMPurify.sanitize(svgInput, { USE_PROFILES: { svg: true, svgFilters: true } }),
            }}
          />
        </SectionCard>
      </div>
    );
  }

  if (impl === "code-to-image") {
    return (
      <div className="editor-pair">
        <SectionCard title="Code Snippet">
          <textarea value={codeSnippet} onChange={(e) => setCodeSnippet(e.target.value)} className={TEXTAREA_CLS} />
        </SectionCard>
        <SectionCard title="Rendered Code Card">
          <div
            className="editor-surface rounded-2xl p-6"
            style={{ background: `linear-gradient(135deg, ${gradStart}, ${gradEnd})` }}
          >
            <div className="rounded-xl bg-[#111318] p-4 font-mono text-[12.5px] text-zinc-100 shadow-2xl whitespace-pre-wrap">
              {codeSnippet}
            </div>
          </div>
        </SectionCard>
      </div>
    );
  }

  if (impl === "font-inspector" || impl === "font-pairing") {
    return (
      <SectionCard title="Editorial + UI Font Pairing Preview">
        <div className="space-y-3 p-4 rounded-xl bg-black/[0.02] dark:bg-white/[0.03]">
          <div style={{ fontFamily: "'Instrument Serif', Georgia, serif" }} className="text-4xl">
            Panora Editorial Heading
          </div>
          <p className="text-[14px] text-muted-foreground">
            Paired with clean geometric sans body copy for legible high-contrast toolbars, KPIs, and data tables.
          </p>
        </div>
      </SectionCard>
    );
  }

  if (impl === "gif-maker" && files.length >= 2) {
    return (
      <div className="studio-columns">
        <SectionCard title="GIF frames & encoder">
          <div className="voice-input">
            <FileDropZone
              accept="image/*"
              multiple
              label={`Loaded ${files.length} frames — drop more images for GIF`}
              hint="Encodes up to 20 frames locally into GIF89a"
              onFiles={(f) => setFiles((p) => [...p, ...f])}
            />
            <button
              type="button"
              className={BTN_PRIMARY}
              disabled={busy}
              onClick={async () => {
                setBusy(true);
                try {
                  const frames: { rgba: Uint8ClampedArray; delayMs: number }[] = [];
                  const w = 320;
                  const h = 240;
                  const c = document.createElement("canvas");
                  c.width = w;
                  c.height = h;
                  const ctx = c.getContext("2d")!;
                  for (const f of files.slice(0, 20)) {
                    const u = URL.createObjectURL(f);
                    const im = new Image();
                    await new Promise<void>((res) => {
                      im.onload = () => res();
                      im.src = u;
                    });
                    ctx.clearRect(0, 0, w, h);
                    ctx.drawImage(im, 0, 0, w, h);
                    frames.push({ rgba: ctx.getImageData(0, 0, w, h).data, delayMs: 450 });
                    URL.revokeObjectURL(u);
                  }
                  downloadBlob(encodeAnimatedGif(frames, w, h), "dropmill-animated.gif");
                } finally {
                  setBusy(false);
                }
              }}
            >
              {busy ? "Encoding GIF89a…" : `Encode & Download Animated GIF (${files.length} frames)`}
            </button>
          </div>
        </SectionCard>
        <SectionCard title="Queued frames">
          <div className="space-y-1.5 text-[12.5px]">
            {files.slice(0, 20).map((f, idx) => (
              <div key={idx} className="flex items-center justify-between rounded-lg border border-black/5 px-2.5 py-1.5">
                <span className="truncate font-medium">
                  Frame {idx + 1}: {f.name}
                </span>
                <span className="font-mono text-[11px] text-muted-foreground">{(f.size / 1024).toFixed(1)} KB</span>
              </div>
            ))}
          </div>
        </SectionCard>
      </div>
    );
  }

  // Focused Mode 1: Image Compressor / Converter / Resizer / Batch
  if (impl === "image-compress" || impl === "image-convert" || impl === "image-resize" || impl === "batch-images") {
    const savingsPct = processedBlob && files[0] ? Math.round((1 - processedBlob.size / files[0].size) * 100) : null;
    return (
      <div className="space-y-4">
        <div className="studio-columns">
          <SectionCard
            title="Source & export settings"
            right={
              !files.length ? (
                <button
                  type="button"
                  onClick={() => createSampleImageFile().then((f) => setFiles([f]))}
                  className={BTN_SECONDARY}
                >
                  Try Sample Image
                </button>
              ) : null
            }
          >
            <div className="voice-input">
              <FileDropZone
                accept="image/*"
                multiple={impl === "batch-images" || Boolean(meta.multiple)}
                label={
                  files.length
                    ? `${files.length} file(s) · ${files[0].name} (${dims.w}×${dims.h})`
                    : `Drop image(s) to ${meta.name.toLowerCase()}`
                }
                hint={meta.hint}
                onFiles={setFiles}
              />
              <div className="grid grid-cols-1 @md:grid-cols-2 gap-3">
                <label className="block text-[12px] font-medium text-muted-foreground">
                  Target Format
                  <select
                    value={format}
                    onChange={(e) => setFormat(e.target.value as typeof format)}
                    className={INPUT_CLS + " mt-1.5"}
                  >
                    <option value="image/webp">WebP (Smallest)</option>
                    <option value="image/jpeg">JPEG</option>
                    <option value="image/png">PNG (Lossless)</option>
                  </select>
                </label>
                <label className="block text-[12px] font-medium text-muted-foreground">
                  Target Width ({targetW}px)
                  <input
                    type="number"
                    min={16}
                    max={4096}
                    value={targetW}
                    onChange={(e) => setTargetW(Number(e.target.value))}
                    className={INPUT_CLS + " mt-1.5"}
                  />
                </label>
              </div>
              <label className="block text-[12.5px] font-medium text-foreground">
                Compression Quality ({Math.round(quality * 100)}%)
                <input
                  type="range"
                  min={0.1}
                  max={1}
                  step={0.05}
                  value={quality}
                  onChange={(e) => setQuality(Number(e.target.value))}
                  className={RANGE_CLS + " mt-1.5 block"}
                />
              </label>
              <div className="flex flex-wrap gap-2">
                <DownloadButton
                  label={busy ? "Optimizing…" : "Optimize & Download"}
                  onClick={() => renderCanvasAndExport(meta.id)}
                />
              </div>
            </div>
          </SectionCard>

          <SectionCard title="Preview & savings">
            {imgSrc ? (
              <div className="space-y-4">
                <div className="checkerboard overflow-hidden rounded-xl border border-black/10 dark:border-white/10 p-2">
                  <img src={imgSrc} alt="Preview" className="mx-auto max-h-64 w-full rounded-lg object-contain" />
                </div>
                <div className="grid grid-cols-1 @md:grid-cols-3 gap-2.5">
                  <StatTile label="Original Size" value={`${(files[0].size / 1024).toFixed(1)} KB`} />
                  <StatTile
                    label="Output Size"
                    value={processedBlob ? `${(processedBlob.size / 1024).toFixed(1)} KB` : "Ready"}
                  />
                  <StatTile label="Savings" value={savingsPct !== null ? `${savingsPct}%` : "—"} />
                </div>
              </div>
            ) : (
              <div className="flex flex-1 flex-col justify-between gap-4">
                <div className="grid grid-cols-1 @md:grid-cols-3 gap-2.5">
                  <StatTile label="Original Size" value="—" />
                  <StatTile label="Output Format" value={format.split("/")[1].toUpperCase()} />
                  <StatTile label="Quality" value={`${Math.round(quality * 100)}%`} />
                </div>
                <div className="editor-surface flex flex-1 min-h-[200px] items-center justify-center p-6 text-center text-[13px] text-secondary">
                  Drop an image on the left (or click Try Sample Image) to inspect dimensions and optimize locally.
                </div>
              </div>
            )}
          </SectionCard>
        </div>
        <PipeBar
          targets={[
            { id: "images-to-pdf", label: "Image → PDF" },
            { id: "offline-ocr", label: "Extract Text (OCR)" },
          ]}
          onPipe={onPipe}
          getPayload={() => ({
            files: processedBlob ? [new File([processedBlob], `${meta.id}.png`, { type: processedBlob.type })] : files,
          })}
        />
      </div>
    );
  }

  // Focused Mode 2: Background Remover
  if (impl === "background-remover") {
    return (
      <div className="studio-columns">
        <SectionCard
          title="Source & tolerance"
          right={
            !files.length ? (
              <button
                type="button"
                onClick={() => createSampleImageFile().then((f) => setFiles([f]))}
                className={BTN_SECONDARY}
              >
                Try Sample Image
              </button>
            ) : null
          }
        >
          <div className="voice-input">
            <FileDropZone
              accept="image/*"
              label={files.length ? files[0].name : "Drop image to remove solid/edge background"}
              hint="Samples top-left backdrop pixel and strips matching halo"
              onFiles={setFiles}
            />
            <label className="block text-[12.5px] font-medium text-foreground">
              Color Similarity Tolerance ({bgTolerance})
              <input
                type="range"
                min={8}
                max={110}
                value={bgTolerance}
                onChange={(e) => setBgTolerance(Number(e.target.value))}
                className={RANGE_CLS + " mt-1.5 block"}
              />
            </label>
          </div>
        </SectionCard>
        <SectionCard
          title="Transparent Cutout Preview"
          right={
            cutoutUrl && processedBlob ? (
              <DownloadButton
                label="Download Transparent PNG"
                onClick={() => downloadBlob(processedBlob, `${meta.id}-transparent.png`)}
              />
            ) : null
          }
        >
          {cutoutUrl ? (
            <div className="checkerboard flex flex-1 min-h-[260px] items-center justify-center rounded-xl p-4">
              <img src={cutoutUrl} alt="Cutout" className="mx-auto max-h-72 object-contain" />
            </div>
          ) : (
            <div className="editor-surface flex flex-1 min-h-[260px] items-center justify-center p-6 text-center text-[13px] text-secondary">
              Select an image on the left to preview the transparent cutout.
            </div>
          )}
        </SectionCard>
      </div>
    );
  }

  // Focused Mode 3: Metadata Inspector & EXIF Stripper
  if (impl === "image-metadata") {
    return (
      <div className="studio-columns">
        <SectionCard title="Image source">
          <div className="voice-input">
            <FileDropZone
              accept="image/*"
              label={files.length ? files[0].name : "Drop image to inspect or strip EXIF/GPS metadata"}
              hint="Re-encoding removes all camera, lens & GPS location tags"
              onFiles={setFiles}
            />
            {files.length > 0 && (
              <DownloadButton
                label="Strip Metadata & Download Clean Copy"
                onClick={() => renderCanvasAndExport(`${meta.id}-clean`)}
              />
            )}
          </div>
        </SectionCard>
        <SectionCard title="Metadata & Privacy Summary">
          {files.length > 0 ? (
            <div className="space-y-4">
              <div className="grid grid-cols-1 @md:grid-cols-2 gap-3">
                <StatTile label="Dimensions" value={`${dims.w} × ${dims.h} px`} />
                <StatTile label="File Size" value={`${(files[0].size / 1024).toFixed(1)} KB`} />
                <StatTile label="MIME Type" value={files[0].type || "image"} />
                <StatTile label="Privacy Action" value="Re-encode strips EXIF/GPS" />
              </div>
              {imgSrc && (
                <img src={imgSrc} alt="Preview" className="mx-auto max-h-56 rounded-xl border border-black/10 object-contain" />
              )}
            </div>
          ) : (
            <div className="editor-surface flex flex-1 min-h-[240px] items-center justify-center p-6 text-center text-[13px] text-secondary">
              Drop a photo on the left to inspect dimensions and export an EXIF-free copy.
            </div>
          )}
        </SectionCard>
      </div>
    );
  }

  // Focused Mode 4: Split / Contact Sheet / Sprite Sheet
  if (impl === "image-split" || impl === "contact-sheet" || impl === "sprite-sheet") {
    return (
      <div className="studio-columns">
        <SectionCard title="Source & slice grid">
          <div className="voice-input">
            <FileDropZone
              accept="image/*"
              label={files.length ? files[0].name : `Drop image for ${meta.name}`}
              hint="Exports clean individual PNG tiles bundled in a ZIP"
              onFiles={setFiles}
            />
            <div className="grid grid-cols-1 @md:grid-cols-2 gap-3">
              <label className="block text-[12px] font-medium text-muted-foreground">
                Columns
                <input
                  type="number"
                  min={1}
                  max={10}
                  value={splitCols}
                  onChange={(e) => setSplitCols(Math.max(1, Number(e.target.value)))}
                  className={INPUT_CLS + " mt-1.5"}
                />
              </label>
              <label className="block text-[12px] font-medium text-muted-foreground">
                Rows
                <input
                  type="number"
                  min={1}
                  max={10}
                  value={splitRows}
                  onChange={(e) => setSplitRows(Math.max(1, Number(e.target.value)))}
                  className={INPUT_CLS + " mt-1.5"}
                />
              </label>
            </div>
            {imgSrc && (
              <DownloadButton
                label={`Split Into ${splitCols * splitRows} Tiles (.zip)`}
                onClick={async () => {
                  const im = new Image();
                  await new Promise<void>((r) => {
                    im.onload = () => r();
                    im.src = imgSrc;
                  });
                  const tw = Math.floor(im.naturalWidth / splitCols);
                  const th = Math.floor(im.naturalHeight / splitRows);
                  const entries: Record<string, Uint8Array> = {};
                  const c = document.createElement("canvas");
                  c.width = tw;
                  c.height = th;
                  const ctx = c.getContext("2d")!;
                  for (let r = 0; r < splitRows; r++) {
                    for (let col = 0; col < splitCols; col++) {
                      ctx.clearRect(0, 0, tw, th);
                      ctx.drawImage(im, col * tw, r * th, tw, th, 0, 0, tw, th);
                      const b = await new Promise<Blob>((res) => c.toBlob((bl) => res(bl!), "image/png"));
                      entries[`tile-r${r + 1}-c${col + 1}.png`] = new Uint8Array(await b.arrayBuffer());
                    }
                  }
                  downloadBlob(
                    new Blob([zipSync(entries) as unknown as BlobPart], { type: "application/zip" }),
                    "sliced-tiles.zip",
                  );
                }}
              />
            )}
          </div>
        </SectionCard>
        <SectionCard title={`Tile Preview (${splitCols}×${splitRows} grid)`}>
          {imgSrc ? (
            <div className="flex flex-1 items-center justify-center">
              <img src={imgSrc} alt="Grid source" className="max-h-80 w-full rounded-xl object-contain" />
            </div>
          ) : (
            <div className="editor-surface flex flex-1 min-h-[240px] items-center justify-center p-6 text-center text-[13px] text-secondary">
              Select an image to slice into {splitCols * splitRows} PNG tiles.
            </div>
          )}
        </SectionCard>
      </div>
    );
  }

  // Focused Mode 5: Photo Editor, Effects, Transform, Redact, Watermark, Caption, ASCII
  return (
    <div className="space-y-4">
      <div className="studio-columns">
        <SectionCard
          title="Image & adjustments"
          right={
            !files.length ? (
              <button
                type="button"
                onClick={() => createSampleImageFile().then((f) => setFiles([f]))}
                className={BTN_SECONDARY}
              >
                Try Sample Image
              </button>
            ) : null
          }
        >
          <div className="voice-input">
            <FileDropZone
              accept="image/*"
              multiple={Boolean(meta.multiple)}
              label={files.length ? `${files[0].name} (${dims.w}×${dims.h})` : "Drop an image to edit"}
              hint={impl === "image-redact" ? "Drag rectangles directly on the preview to redact" : meta.hint}
              onFiles={setFiles}
            />

            <div className="grid grid-cols-1 @md:grid-cols-2 gap-3">
              <label className="block text-[12px] font-medium text-muted-foreground">
                Export Format
                <select
                  value={format}
                  onChange={(e) => setFormat(e.target.value as typeof format)}
                  className={INPUT_CLS + " mt-1.5"}
                >
                  <option value="image/webp">WebP</option>
                  <option value="image/png">PNG</option>
                  <option value="image/jpeg">JPEG</option>
                </select>
              </label>
              <label className="block text-[12px] font-medium text-muted-foreground">
                Width ({targetW}px)
                <input
                  type="number"
                  min={16}
                  max={4096}
                  value={targetW}
                  onChange={(e) => setTargetW(Number(e.target.value))}
                  className={INPUT_CLS + " mt-1.5"}
                />
              </label>
            </div>

            <div>
              <div className="mb-1.5 text-[12px] font-medium text-muted-foreground">Transform ({rotateDeg}°)</div>
              <div className="flex flex-wrap gap-1.5">
                <button type="button" onClick={() => setRotateDeg((d) => (d + 90) % 360)} className={BTN_SECONDARY}>
                  +90°
                </button>
                <button
                  type="button"
                  onClick={() => setFlipX((f) => !f)}
                  className={flipX ? BTN_PRIMARY : BTN_SECONDARY}
                >
                  Flip H
                </button>
                <button
                  type="button"
                  onClick={() => setGrayscale((g) => (g ? 0 : 100))}
                  className={grayscale ? BTN_PRIMARY : BTN_SECONDARY}
                >
                  B&amp;W
                </button>
                {redactRects.length > 0 && (
                  <button type="button" onClick={() => setRedactRects((r) => r.slice(0, -1))} className={BTN_SECONDARY}>
                    Undo Redact
                  </button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 @md:grid-cols-2 gap-3">
              <label className="block text-[12px] font-medium text-foreground">
                Quality ({Math.round(quality * 100)}%)
                <input
                  type="range"
                  min={0.1}
                  max={1}
                  step={0.05}
                  value={quality}
                  onChange={(e) => setQuality(Number(e.target.value))}
                  className={RANGE_CLS + " mt-1 block"}
                />
              </label>
              <label className="block text-[12px] font-medium text-foreground">
                Brightness ({brightness}%)
                <input
                  type="range"
                  min={30}
                  max={200}
                  value={brightness}
                  onChange={(e) => setBrightness(Number(e.target.value))}
                  className={RANGE_CLS + " mt-1 block"}
                />
              </label>
              <label className="block text-[12px] font-medium text-foreground">
                Contrast ({contrast}%)
                <input
                  type="range"
                  min={30}
                  max={200}
                  value={contrast}
                  onChange={(e) => setContrast(Number(e.target.value))}
                  className={RANGE_CLS + " mt-1 block"}
                />
              </label>
              <label className="block text-[12px] font-medium text-foreground">
                Saturate ({saturate}%)
                <input
                  type="range"
                  min={0}
                  max={200}
                  value={saturate}
                  onChange={(e) => setSaturate(Number(e.target.value))}
                  className={RANGE_CLS + " mt-1 block"}
                />
              </label>
              <label className="block text-[12px] font-medium text-foreground @md:col-span-2">
                Blur ({blurPx}px)
                <input
                  type="range"
                  min={0}
                  max={24}
                  value={blurPx}
                  onChange={(e) => setBlurPx(Number(e.target.value))}
                  className={RANGE_CLS + " mt-1 block"}
                />
              </label>
            </div>

            {(impl === "image-watermark" || impl === "image-caption") && (
              <label className="block text-[12px] font-medium text-muted-foreground">
                Overlay Text
                <input
                  value={watermarkText}
                  onChange={(e) => setWatermarkText(e.target.value)}
                  className={INPUT_CLS + " mt-1.5"}
                />
              </label>
            )}
          </div>
        </SectionCard>

        <SectionCard
          title="Live Preview"
          right={
            imgSrc ? (
              impl === "favicon-generator" ? (
                <DownloadButton
                  label="Download Favicon Pack (.zip)"
                  onClick={async () => {
                    const im = new Image();
                    await new Promise<void>((r) => {
                      im.onload = () => r();
                      im.src = imgSrc;
                    });
                    const entries: Record<string, Uint8Array> = {};
                    for (const sz of [16, 32, 48, 180, 512]) {
                      const c = document.createElement("canvas");
                      c.width = sz;
                      c.height = sz;
                      c.getContext("2d")!.drawImage(im, 0, 0, sz, sz);
                      const b = await new Promise<Blob>((res) => c.toBlob((bl) => res(bl!), "image/png"));
                      entries[`icon-${sz}x${sz}.png`] = new Uint8Array(await b.arrayBuffer());
                    }
                    downloadBlob(
                      new Blob([zipSync(entries) as unknown as BlobPart], { type: "application/zip" }),
                      "favicons.zip",
                    );
                  }}
                />
              ) : (
                <DownloadButton
                  label={busy ? "Processing…" : "Process & Download"}
                  onClick={() => renderCanvasAndExport(meta.id)}
                />
              )
            ) : null
          }
        >
          {imgSrc ? (
            <div className="space-y-4">
              <div className="checkerboard relative overflow-hidden rounded-xl border border-black/10 dark:border-white/10 p-2">
                <img
                  src={imgSrc}
                  alt="Preview"
                  onPointerDown={(e) => {
                    if (impl !== "image-redact") return;
                    const r = e.currentTarget.getBoundingClientRect();
                    redactStartRef.current = { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height };
                  }}
                  onPointerUp={(e) => {
                    if (impl !== "image-redact" || !redactStartRef.current) return;
                    const r = e.currentTarget.getBoundingClientRect();
                    const s = redactStartRef.current;
                    redactStartRef.current = null;
                    const ex = (e.clientX - r.left) / r.width;
                    const ey = (e.clientY - r.top) / r.height;
                    setRedactRects((prev) => [
                      ...prev,
                      { x: Math.min(s.x, ex), y: Math.min(s.y, ey), w: Math.abs(ex - s.x), h: Math.abs(ey - s.y) },
                    ]);
                  }}
                  className={`max-h-[340px] w-full rounded-lg object-contain select-none ${impl === "image-redact" ? "cursor-crosshair" : ""}`}
                  style={{
                    filter: `brightness(${brightness}%) contrast(${contrast}%) saturate(${saturate}%) blur(${blurPx}px) grayscale(${grayscale}%) sepia(${sepia}%)`,
                    transform: `rotate(${rotateDeg}deg) scaleX(${flipX ? -1 : 1})`,
                  }}
                />
                {redactRects.map((rr, i) => (
                  <div
                    key={i}
                    className="pointer-events-none absolute bg-black/95"
                    style={{
                      left: `${rr.x * 100}%`,
                      top: `${rr.y * 100}%`,
                      width: `${rr.w * 100}%`,
                      height: `${rr.h * 100}%`,
                    }}
                  />
                ))}
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between text-[12px] font-medium text-muted-foreground">
                  <span>Extracted Palette</span>
                  {processedBlob && (
                    <span className="font-mono text-foreground">
                      Output: {(processedBlob.size / 1024).toFixed(1)} KB
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap gap-2">
                  {palette.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => navigator.clipboard?.writeText(c)}
                      className="flex items-center gap-1.5 rounded-lg border border-black/10 px-2 py-1 text-[11px] font-mono"
                    >
                      <span
                        className="h-3.5 w-3.5 rounded-full border border-black/10"
                        style={{ backgroundColor: c }}
                      />
                      {c}
                    </button>
                  ))}
                </div>
              </div>

              {impl === "image-ascii" && asciiArt && (
                <div>
                  <div className="mb-1.5 flex items-center justify-between">
                    <span className="text-[12px] font-medium text-muted-foreground">ASCII Art</span>
                    <CopyButton value={asciiArt} />
                  </div>
                  <pre className="overflow-x-auto rounded-xl border border-black/10 p-3 font-mono text-[9px] leading-[1.05]">
                    {asciiArt}
                  </pre>
                </div>
              )}
            </div>
          ) : (
            <div className="flex flex-1 flex-col justify-between gap-4">
              <div className="grid grid-cols-1 @md:grid-cols-3 gap-2.5">
                <StatTile label="Format" value={format.split("/")[1].toUpperCase()} />
                <StatTile label="Target Width" value={`${targetW}px`} />
                <StatTile label="Processing" value="100% On-Device" />
              </div>
              <div className="editor-surface flex flex-1 min-h-[240px] items-center justify-center p-6 text-center text-[13px] text-secondary">
                Drop an image on the left (or click Try Sample Image) to edit filters, transform, extract palette & export.
              </div>
            </div>
          )}
        </SectionCard>
      </div>

      <PipeBar
        targets={[
          { id: "images-to-pdf", label: "Image → PDF" },
          { id: "offline-ocr", label: "Extract Text (OCR)" },
          { id: "p2p-webrtc-drop", label: "P2P Share" },
        ]}
        onPipe={onPipe}
        getPayload={() => ({
          files: processedBlob ? [new File([processedBlob], `${meta.id}.png`, { type: processedBlob.type })] : files,
        })}
      />
    </div>
  );
}
