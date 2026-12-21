import { useEffect, useMemo, useRef, useState } from "react";
import type { ToolComponentProps } from "@/engines/types";
import { BTN_PRIMARY, BTN_SECONDARY, CopyButton, INPUT_CLS, SectionCard, StatTile, TEXTAREA_CLS } from "./ui";

// ---------- Color math for Tailwind Palette ----------
function hexToHsl(hex: string): [number, number, number] {
  const c = hex.replace("#", "").padEnd(6, "0");
  const r = parseInt(c.slice(0, 2), 16) / 255;
  const g = parseInt(c.slice(2, 4), 16) / 255;
  const b = parseInt(c.slice(4, 6), 16) / 255;
  const max = Math.max(r, g, b),
    min = Math.min(r, g, b);
  let h = 0,
    s = 0;
  const l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r:
        h = (g - b) / d + (g < b ? 6 : 0);
        break;
      case g:
        h = (b - r) / d + 2;
        break;
      case b:
        h = (r - g) / d + 4;
        break;
    }
    h /= 6;
  }
  return [Math.round(h * 360), Math.round(s * 100), Math.round(l * 100)];
}

function hslToHex(h: number, s: number, l: number): string {
  const ll = l / 100;
  const a = (s * Math.min(ll, 1 - ll)) / 100;
  const f = (n: number) => {
    const k = (n + h / 30) % 12;
    const col = ll - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
    return Math.round(255 * col)
      .toString(16)
      .padStart(2, "0");
  };
  return `#${f(0)}${f(8)}${f(4)}`;
}

function TailwindPaletteGen() {
  const [baseHex, setBaseHex] = useState("#0A84FF");
  const [tokenName, setTokenName] = useState("brand");

  const stops: [string, number, number][] = [
    ["50", 97, 0.85],
    ["100", 93, 0.9],
    ["200", 85, 0.92],
    ["300", 74, 0.95],
    ["400", 62, 0.98],
    ["500", 52, 1.0],
    ["600", 44, 1.0],
    ["700", 36, 0.96],
    ["800", 27, 0.9],
    ["900", 19, 0.85],
    ["950", 11, 0.82],
  ];

  const [h, s] = hexToHsl(baseHex);
  const scale = stops.map(([step, l, sMul]) => ({
    step,
    hex: step === "500" ? baseHex.toLowerCase() : hslToHex(h, Math.min(100, Math.round(s * sMul)), l),
  }));

  const cssVars = `@theme {\n${scale.map((x) => `  --color-${tokenName}-${x.step}: ${x.hex};`).join("\n")}\n}`;

  return (
    <div className="studio-columns">
      <SectionCard title="Brand base & perceptual shade scale">
        <div className="space-y-4">
          <div className="grid grid-cols-1 @md:grid-cols-2 gap-3">
            <label className="block">
              <span className="mb-1.5 block text-[12px] font-medium text-muted-foreground">Brand Base Color</span>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={baseHex}
                  onChange={(e) => setBaseHex(e.target.value)}
                  className="h-9 w-14 rounded-lg cursor-pointer"
                />
                <input value={baseHex} onChange={(e) => setBaseHex(e.target.value)} className={INPUT_CLS + " font-mono"} />
              </div>
            </label>
            <label className="block">
              <span className="mb-1.5 block text-[12px] font-medium text-muted-foreground">Token Prefix</span>
              <input value={tokenName} onChange={(e) => setTokenName(e.target.value || "brand")} className={INPUT_CLS} />
            </label>
          </div>
          <div>
            <div className="mb-1.5 text-[12px] font-medium text-muted-foreground">Click any swatch to copy hex</div>
            <div className="grid grid-cols-2 @md:grid-cols-3 gap-2">
              {scale.map((sw) => (
                <button
                  key={sw.step}
                  type="button"
                  onClick={() => navigator.clipboard?.writeText(sw.hex)}
                  className="rounded-xl border border-black/10 dark:border-white/10 p-1.5 text-left hover:scale-[1.02] transition-transform"
                >
                  <div className="h-9 w-full rounded-lg" style={{ backgroundColor: sw.hex }} />
                  <div className="mt-1 flex justify-between text-[10.5px] font-mono">
                    <span className="font-semibold">{sw.step}</span>
                    <span className="text-muted-foreground">{sw.hex}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </SectionCard>
      <SectionCard title="Tailwind v4 @theme Variables" right={<CopyButton value={cssVars} />}>
        <textarea readOnly value={cssVars} className={TEXTAREA_CLS + " min-h-[340px]"} />
      </SectionCard>
    </div>
  );
}

// ---------- JSON -> Zod / Pydantic / SQL / TS ----------
function inferSchema(val: unknown, name = "Root"): { zod: string; pydantic: string; sql: string } {
  const sample = Array.isArray(val) ? (val[0] ?? {}) : val;
  if (!sample || typeof sample !== "object") {
    return {
      zod: "const Schema = z.unknown();",
      pydantic: "class Root(BaseModel):\n    pass",
      sql: "CREATE TABLE root ();",
    };
  }
  const entries = Object.entries(sample as Record<string, unknown>);
  const zodFields = entries.map(([k, v]) => {
    const t =
      typeof v === "number"
        ? "z.number()"
        : typeof v === "boolean"
          ? "z.boolean()"
          : Array.isArray(v)
            ? "z.array(z.unknown())"
            : typeof v === "object" && v !== null
              ? "z.record(z.string(), z.unknown())"
              : "z.string()";
    return `  ${k}: ${t},`;
  });
  const pyFields = entries.map(([k, v]) => {
    const t =
      typeof v === "number"
        ? Number.isInteger(v)
          ? "int"
          : "float"
        : typeof v === "boolean"
          ? "bool"
          : Array.isArray(v)
            ? "list[Any]"
            : typeof v === "object" && v !== null
              ? "dict[str, Any]"
              : "str";
    return `    ${k}: ${t}`;
  });
  const sqlFields = entries.map(([k, v]) => {
    const t =
      typeof v === "number"
        ? Number.isInteger(v)
          ? "INTEGER"
          : "DOUBLE PRECISION"
        : typeof v === "boolean"
          ? "BOOLEAN"
          : typeof v === "object" && v !== null
            ? "JSONB"
            : "TEXT";
    return `  ${k} ${t}`;
  });
  return {
    zod: `import { z } from "zod";\n\nexport const ${name}Schema = z.object({\n${zodFields.join("\n")}\n});\nexport type ${name} = z.infer<typeof ${name}Schema>;`,
    pydantic: `from pydantic import BaseModel\nfrom typing import Any\n\nclass ${name}(BaseModel):\n${pyFields.join("\n")}`,
    sql: `CREATE TABLE ${name.toLowerCase()}s (\n${sqlFields.join(",\n")}\n);`,
  };
}

function JsonToSchemaView({ initialText }: { initialText?: string }) {
  const [jsonStr, setJsonStr] = useState(
    initialText ||
      JSON.stringify(
        { id: 101, email: "ada@dropmill.local", active: true, score: 98.5, tags: ["local", "offline"] },
        null,
        2,
      ),
  );
  const [target, setTarget] = useState<"zod" | "pydantic" | "sql">("zod");

  const result = useMemo(() => {
    try {
      const parsed = JSON.parse(jsonStr);
      return { ok: true, schemas: inferSchema(parsed, "RecordItem") };
    } catch (e) {
      return { ok: false, error: e instanceof Error ? e.message : "Invalid JSON" };
    }
  }, [jsonStr]);

  const outText = result.ok ? result.schemas![target] : result.error!;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-1.5">
        {(["zod", "pydantic", "sql"] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTarget(t)}
            className={target === t ? BTN_PRIMARY : BTN_SECONDARY}
          >
            {t === "zod" ? "Zod + TypeScript" : t === "pydantic" ? "Python Pydantic" : "PostgreSQL / SQLite DDL"}
          </button>
        ))}
      </div>
      <div className="editor-pair">
        <SectionCard title="Sample JSON Input">
          <textarea value={jsonStr} onChange={(e) => setJsonStr(e.target.value)} className={TEXTAREA_CLS} />
        </SectionCard>
        <SectionCard title="Generated Schema" right={<CopyButton value={outText} />}>
          <textarea readOnly value={outText} className={TEXTAREA_CLS} />
        </SectionCard>
      </div>
    </div>
  );
}

// ---------- OpenGraph / SEO / Robots / Sitemap ----------
function OgSeoGenerator() {
  const [title, setTitle] = useState("Dropmill — 567 Local-First Browser Tools");
  const [desc, setDesc] = useState("Process images, PDFs, diagrams, OCR, and data locally with zero uploads.");
  const [url, setUrl] = useState("https://dropmill.local/");
  const [img, setImg] = useState("https://dropmill.local/og-cover.png");
  const [tab, setTab] = useState<"meta" | "robots" | "sitemap">("meta");

  const metaTags = `<title>${title}</title>\n<meta name="description" content="${desc}" />\n<meta property="og:type" content="website" />\n<meta property="og:url" content="${url}" />\n<meta property="og:title" content="${title}" />\n<meta property="og:description" content="${desc}" />\n<meta property="og:image" content="${img}" />\n<meta name="twitter:card" content="summary_large_image" />\n<meta name="twitter:title" content="${title}" />\n<meta name="twitter:description" content="${desc}" />`;
  const robotsTxt = `User-agent: *\nAllow: /\nSitemap: ${url.replace(/\/$/, "")}/sitemap.xml`;
  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>${url}</loc><priority>1.0</priority></url>\n</urlset>`;
  const code = tab === "meta" ? metaTags : tab === "robots" ? robotsTxt : sitemapXml;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-1.5">
        <button type="button" onClick={() => setTab("meta")} className={tab === "meta" ? BTN_PRIMARY : BTN_SECONDARY}>
          Meta / OG Tags
        </button>
        <button
          type="button"
          onClick={() => setTab("robots")}
          className={tab === "robots" ? BTN_PRIMARY : BTN_SECONDARY}
        >
          robots.txt
        </button>
        <button
          type="button"
          onClick={() => setTab("sitemap")}
          className={tab === "sitemap" ? BTN_PRIMARY : BTN_SECONDARY}
        >
          sitemap.xml
        </button>
      </div>
      <div className="studio-columns">
        <SectionCard title="Page metadata & social preview">
          <div className="space-y-3.5">
            <label className="block">
              <span className="mb-1 block text-[11.5px] font-medium text-muted-foreground">Page Title</span>
              <input value={title} onChange={(e) => setTitle(e.target.value)} className={INPUT_CLS} />
            </label>
            <label className="block">
              <span className="mb-1 block text-[11.5px] font-medium text-muted-foreground">Canonical URL</span>
              <input value={url} onChange={(e) => setUrl(e.target.value)} className={INPUT_CLS} />
            </label>
            <label className="block">
              <span className="mb-1 block text-[11.5px] font-medium text-muted-foreground">OG Image URL</span>
              <input value={img} onChange={(e) => setImg(e.target.value)} className={INPUT_CLS} />
            </label>
            <label className="block">
              <span className="mb-1 block text-[11.5px] font-medium text-muted-foreground">Meta Description</span>
              <input value={desc} onChange={(e) => setDesc(e.target.value)} className={INPUT_CLS} />
            </label>
            <div>
              <div className="mb-1.5 text-[11.5px] font-medium text-muted-foreground">X / Slack / Google Social Card Preview</div>
              <div className="rounded-xl border border-black/10 dark:border-white/10 bg-white dark:bg-zinc-900 p-4 space-y-1">
                <div className="text-[11px] text-muted-foreground truncate">{url}</div>
                <div className="text-[15px] font-semibold text-[#1a0dab] dark:text-[#8ab4f8]">{title}</div>
                <div className="text-[12.5px] text-secondary">{desc}</div>
              </div>
            </div>
          </div>
        </SectionCard>
        <SectionCard title={tab === "meta" ? "Generated Meta / OG Tags" : tab === "robots" ? "robots.txt" : "sitemap.xml"} right={<CopyButton value={code} />}>
          <textarea readOnly value={code} className={TEXTAREA_CLS + " min-h-[340px]"} />
        </SectionCard>
      </div>
    </div>
  );
}

// ---------- Pre-Call Hardware & Dead Pixel Check ----------
function HardwareTester() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [camActive, setCamActive] = useState(false);
  const [micLevel, setMicLevel] = useState(0);
  const [pixelColor, setPixelColor] = useState<string | null>(null);
  const [status, setStatus] = useState("Ready — test camera, microphone level, stereo speakers, or dead pixels.");

  const startAvCheck = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      streamRef.current = stream;
      if (videoRef.current) videoRef.current.srcObject = stream;
      setCamActive(true);
      const ctx = new AudioContext();
      const src = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      src.connect(analyser);
      const data = new Uint8Array(analyser.frequencyBinCount);
      const tick = () => {
        if (!streamRef.current) return;
        analyser.getByteTimeDomainData(data);
        let peak = 0;
        for (const v of data) peak = Math.max(peak, Math.abs(v - 128));
        setMicLevel(Math.min(100, Math.round((peak / 128) * 200)));
        requestAnimationFrame(tick);
      };
      tick();
      setStatus("Camera + Microphone stream active.");
    } catch (e) {
      setStatus(`Permission or hardware unavailable: ${e instanceof Error ? e.message : String(e)}`);
    }
  };

  const stopAv = () => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setCamActive(false);
    setMicLevel(0);
  };

  const playChannel = (pan: -1 | 1) => {
    const ctx = new AudioContext();
    const osc = ctx.createOscillator();
    const panner = ctx.createStereoPanner();
    panner.pan.value = pan;
    osc.frequency.value = pan === -1 ? 440 : 587;
    osc.connect(panner).connect(ctx.destination);
    osc.start();
    setTimeout(() => {
      osc.stop();
      ctx.close();
    }, 450);
  };

  useEffect(() => stopAv, []);

  if (pixelColor) {
    const colors = ["#ff0000", "#00ff00", "#0000ff", "#ffffff", "#000000"];
    return (
      <div
        onClick={() => {
          const next = colors.indexOf(pixelColor) + 1;
          setPixelColor(next < colors.length ? colors[next] : null);
        }}
        style={{ backgroundColor: pixelColor }}
        className="fixed inset-0 z-[100] flex cursor-pointer items-end justify-center p-8"
      >
        <div className="rounded-xl bg-black/70 px-4 py-2 text-xs text-white">
          Click anywhere to cycle dead-pixel color or exit
        </div>
      </div>
    );
  }

  return (
    <div className="studio-columns">
      <SectionCard title="Hardware checks & status">
        <div className="space-y-4">
          <StatTile label="Diagnostic Status" value={status} />
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={camActive ? stopAv : startAvCheck} className={BTN_PRIMARY}>
              {camActive ? "Stop Camera & Mic" : "Test Webcam & Microphone"}
            </button>
            <button type="button" onClick={() => playChannel(-1)} className={BTN_SECONDARY}>
              Test Left Speaker
            </button>
            <button type="button" onClick={() => playChannel(1)} className={BTN_SECONDARY}>
              Test Right Speaker
            </button>
            <button type="button" onClick={() => setPixelColor("#ff0000")} className={BTN_SECONDARY}>
              Dead Pixel Screen Check
            </button>
          </div>
          {camActive && (
            <div>
              <div className="mb-1.5 text-[12px] font-medium text-muted-foreground">
                Microphone Input Level ({micLevel}%)
              </div>
              <div className="h-3 w-full overflow-hidden rounded-full bg-black/10 dark:bg-white/10">
                <div
                  className="h-full bg-[var(--ios-green)] transition-all duration-75"
                  style={{ width: `${micLevel}%` }}
                />
              </div>
            </div>
          )}
        </div>
      </SectionCard>
      <SectionCard title="Live Camera Stage">
        {camActive ? (
          <video
            ref={videoRef}
            autoPlay
            muted
            playsInline
            className="w-full min-h-[260px] max-h-80 rounded-2xl bg-black object-cover scale-x-[-1]"
          />
        ) : (
          <div className="editor-surface flex flex-1 min-h-[260px] items-center justify-center p-6 text-center text-[13px] text-secondary">
            Click “Test Webcam &amp; Microphone” to preview camera feed and live audio meter, or run speaker &amp; dead-pixel checks.
          </div>
        )}
      </SectionCard>
    </div>
  );
}

export function DevGrowthAndHardwareView({ meta, initialData }: ToolComponentProps) {
  if (meta.impl === "tailwind-palette-generator") return <TailwindPaletteGen />;
  if (meta.impl === "json-to-schema") return <JsonToSchemaView initialText={initialData?.text} />;
  if (meta.impl === "og-meta-generator") return <OgSeoGenerator />;
  return <HardwareTester />;
}
