import { useEffect, useRef, useState, type PointerEvent } from "react";
import type { ToolComponentProps } from "@/engines/types";
import { pixelate } from "@/engines/pixel-effects";
import { open, save } from "./forms/images.ts";
import { BTN_PRIMARY, BTN_SECONDARY, CopyButton, createSampleImageFile, DownloadButton, downloadBlob, FileDropZone, INPUT_CLS, SectionCard, StatTile, TEXTAREA_CLS } from "./ui";

// ---------- Hide parts of an image ----------
type Area = { x: number; y: number; w: number; h: number; pixels: boolean };
function RegionStudio({ meta, initialData }: ToolComponentProps) {
  const [file, setFile] = useState(initialData?.files?.[0]);
  const [source, setSource] = useState<HTMLCanvasElement>();
  const [areas, setAreas] = useState<Area[]>([]);
  const [draft, setDraft] = useState<Area>();
  const [mosaic, setMosaic] = useState(meta.preset?.tool === "pixelate");
  const [error, setError] = useState("");
  const view = useRef<HTMLCanvasElement>(null);
  const start = useRef<{ x: number; y: number } | null>(null);
  useEffect(() => {
    if (!file) return;
    let closed = false;
    setAreas([]), setSource(undefined), setError("");
    open(file).then((c) => !closed && setSource(c), (e) => !closed && setError(e.message));
    return () => {
      closed = true;
    };
  }, [file]);
  // The preview is the exported picture itself, so what is hidden here is hidden in the file.
  useEffect(() => {
    const c = view.current;
    if (!c || !source) return;
    c.width = source.width;
    c.height = source.height;
    const g = c.getContext("2d", { willReadFrequently: true })!;
    g.drawImage(source, 0, 0);
    for (const a of draft ? [...areas, draft] : areas) {
      if (a.w < 1 || a.h < 1) continue;
      if (a.pixels) {
        const part = g.getImageData(a.x, a.y, a.w, a.h);
        pixelate(part, Math.max(12, Math.max(a.w, a.h) / 8));
        g.putImageData(part, a.x, a.y);
      } else (g.fillStyle = "#000"), g.fillRect(a.x, a.y, a.w, a.h);
    }
  }, [source, areas, draft]);
  const point = (e: PointerEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const [w, h] = [e.currentTarget.width, e.currentTarget.height];
    return { x: Math.min(w, Math.max(0, ((e.clientX - r.left) / r.width) * w)), y: Math.min(h, Math.max(0, ((e.clientY - r.top) / r.height) * h)) };
  };
  const area = (e: PointerEvent<HTMLCanvasElement>): Area => {
    const [a, b] = [start.current!, point(e)];
    const [x, y] = [Math.floor(Math.min(a.x, b.x)), Math.floor(Math.min(a.y, b.y))];
    return { x, y, w: Math.ceil(Math.max(a.x, b.x)) - x, h: Math.ceil(Math.max(a.y, b.y)) - y, pixels: mosaic };
  };
  const name = (file?.name.replace(/\.[^.]*$/, "") ?? "image") + "-redacted.png";
  return (
    <div className="space-y-4">
      <SectionCard
        title="Drag over anything you want to hide"
        right={source && areas.length > 0 && <DownloadButton label="Download PNG" onClick={() => void save(view.current!).then((b) => downloadBlob(b, name))} />}
      >
        <div className="space-y-3">
          <FileDropZone accept="image/*" label={file?.name ?? "Choose or drop an image"} hint={meta.hint} onFiles={(f) => setFile(f[0])} />
          <div className="flex flex-wrap gap-2">
            {!file && <button type="button" className={BTN_SECONDARY} onClick={() => void createSampleImageFile().then(setFile)}>Try sample image</button>}
            <button type="button" className={mosaic ? BTN_SECONDARY : BTN_PRIMARY} aria-pressed={!mosaic} onClick={() => setMosaic(false)}>Black box</button>
            <button type="button" className={mosaic ? BTN_PRIMARY : BTN_SECONDARY} aria-pressed={mosaic} onClick={() => setMosaic(true)}>Pixelate</button>
            {areas.length > 0 && <button type="button" className={BTN_SECONDARY} onClick={() => setAreas((a) => a.slice(0, -1))}>Undo</button>}
          </div>
          {mosaic && <p className="text-[12.5px] text-secondary">Pixelated text can sometimes be guessed. Use a black box for names, numbers and passwords.</p>}
          {error && <p role="alert">{error}</p>}
          {source && (
            <canvas
              ref={view}
              aria-label="Image with hidden areas"
              className="mx-auto block max-h-[65vh] max-w-full cursor-crosshair touch-none"
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId);
                start.current = point(e);
              }}
              onPointerMove={(e) => start.current && setDraft(area(e))}
              onPointerUp={(e) => {
                if (!start.current) return;
                const a = area(e);
                start.current = null;
                setDraft(undefined);
                if (a.w > 3 && a.h > 3) setAreas((list) => [...list, a]);
              }}
              onPointerCancel={() => {
                start.current = null;
                setDraft(undefined);
              }}
            />
          )}
        </div>
      </SectionCard>
    </div>
  );
}

// ---------- Timers ----------
let audio: AudioContext | undefined;
function beep(times = 3) {
  audio ??= new AudioContext();
  void audio.resume();
  for (let i = 0; i < times; i++) {
    const [o, g, t] = [audio.createOscillator(), audio.createGain(), audio.currentTime + i * 0.35];
    o.frequency.value = 880;
    g.gain.setValueAtTime(0.25, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
    o.connect(g).connect(audio.destination);
    o.start(t);
    o.stop(t + 0.3);
  }
}
const pad = (n: number) => String(n).padStart(2, "0");
const clock = (ms: number, tenths: boolean) => {
  const s = tenths ? Math.floor(ms / 1000) : Math.ceil(ms / 1000);
  return `${s >= 3600 ? Math.floor(s / 3600) + ":" : ""}${pad(Math.floor(s / 60) % 60)}:${pad(s % 60)}${tenths ? "." + pad(Math.floor(ms / 10) % 100) : ""}`;
};
function Timers({ meta }: ToolComponentProps) {
  const mode = String(meta.preset?.mode ?? meta.id);
  const up = mode === "stopwatch";
  const pomodoro = mode === "pomodoro";
  const [minutes, setMinutes] = useState({ focus: 25, short: 5, long: 15, timer: 5, seconds: 0 });
  const [round, setRound] = useState(0);
  const [running, setRunning] = useState(false);
  const [saved, setSaved] = useState(0);
  const [started, setStarted] = useState(0);
  const [now, setNow] = useState(0);
  const [laps, setLaps] = useState<number[]>([]);
  const onBreak = round % 2 === 1;
  const longBreak = round % 8 === 7;
  const goal = 60000 * (pomodoro ? (longBreak ? minutes.long : onBreak ? minutes.short : minutes.focus) : minutes.timer) + (pomodoro ? 0 : minutes.seconds * 1000);
  // Time comes from the clock, not from counting ticks, so a background tab stays correct.
  const elapsed = saved + (running ? Math.max(0, now - started) : 0);
  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setNow(Date.now()), up ? 40 : 200);
    return () => clearInterval(id);
  }, [running, up]);
  useEffect(() => {
    if (up || !running || elapsed < goal) return;
    beep();
    setSaved(pomodoro ? 0 : goal);
    if (pomodoro) setRound((r) => r + 1), setStarted(Date.now()), setNow(Date.now());
    else setRunning(false);
  }, [elapsed, goal, running, up, pomodoro]);
  const toggle = () => {
    if (running) setSaved(elapsed), setRunning(false);
    else {
      if (!up) beep(0);
      if (!up && saved >= goal) setSaved(0);
      setStarted(Date.now()), setNow(Date.now()), setRunning(goal > 0 || up);
    }
  };
  const reset = () => (setRunning(false), setSaved(0), setLaps([]), setRound(0));
  const inputs: [keyof typeof minutes, string][] = up ? [] : pomodoro ? [["focus", "Focus (min)"], ["short", "Short break (min)"], ["long", "Long break (min)"]] : [["timer", "Minutes"], ["seconds", "Seconds"]];
  return (
    <div className="space-y-4 text-center">
      <SectionCard title={pomodoro ? `Round ${(Math.floor(round / 2) % 4) + 1} of 4: ${longBreak ? "long break" : onBreak ? "short break" : "focus"}` : meta.name}>
        <div role="timer" className="py-6 text-5xl font-bold tabular-nums">{clock(up ? elapsed : Math.max(0, goal - elapsed), up)}</div>
        <div className="flex flex-wrap justify-center gap-2">
          <button type="button" className={BTN_PRIMARY} onClick={toggle}>{running ? "Pause" : elapsed && (up || elapsed < goal) ? "Resume" : "Start"}</button>
          {up && <button type="button" className={BTN_SECONDARY} disabled={!running} onClick={() => setLaps((l) => [...l, saved + Date.now() - started])}>Lap</button>}
          {pomodoro && <button type="button" className={BTN_SECONDARY} onClick={() => (setRound((r) => r + 1), setSaved(0), setStarted(Date.now()), setNow(Date.now()))}>Skip</button>}
          <button type="button" className={BTN_SECONDARY} onClick={reset}>Reset</button>
        </div>
        {inputs.length > 0 && (
          <div className="mx-auto mt-5 grid max-w-md grid-cols-2 @md:grid-cols-3 gap-3 text-left">
            {inputs.map(([key, label]) => (
              <label key={key} className="block text-[12px] font-medium text-muted-foreground">
                {label}
                <input type="number" min={0} max={key === "seconds" ? 59 : 999} disabled={running} value={minutes[key]} onChange={(e) => (setSaved(0), setMinutes((m) => ({ ...m, [key]: Math.min(999, Math.max(0, Number(e.target.value) || 0)) })))} className={INPUT_CLS + " mt-1.5"} />
              </label>
            ))}
          </div>
        )}
      </SectionCard>
      {laps.length > 0 && (
        <SectionCard title="Laps" right={<CopyButton value={laps.map((l, i) => `Lap ${i + 1}\t${clock(l - (laps[i - 1] ?? 0), true)}\t${clock(l, true)}`).join("\n")} />}>
          <div className="grid grid-cols-1 @md:grid-cols-2 gap-2.5">
            {laps.map((l, i) => <StatTile key={i} label={`Lap ${i + 1}, total ${clock(l, true)}`} value={clock(l - (laps[i - 1] ?? 0), true)} />)}
          </div>
        </SectionCard>
      )}
    </div>
  );
}

// ---------- Code playground ----------
const START = {
  html: "<h1>Hello</h1>\n<button>Press me</button>",
  css: "body { font-family: system-ui; padding: 24px; }\nbutton { padding: 10px 16px; border-radius: 8px; }",
  js: 'document.querySelector("button").onclick = () => console.log("Pressed");\nconsole.log("Ready", [1, 2, 3].map((n) => n * 2));',
};
const POLICY = "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; font-src data:";
function page({ html, css, js }: typeof START, token: string) {
  const hook = `(() => { const send = (kind, list) => parent.postMessage({ token: ${JSON.stringify(token)}, kind, text: list.map((v) => { try { return typeof v === "string" ? v : v instanceof Error ? String(v) : JSON.stringify(v) ?? String(v); } catch { return String(v); } }).join(" ") }, "*"); for (const k of ["log", "info", "warn", "error"]) console[k] = (...a) => send(k, a); addEventListener("error", (e) => send("error", [e.message])); addEventListener("unhandledrejection", (e) => send("error", [String(e.reason)])); })();`;
  const safe = (s: string, tag: string) => s.replace(new RegExp(`</(?=${tag})`, "gi"), "<\\/");
  return `<!doctype html><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="${POLICY}"><script>${hook}</script><style>${safe(css, "style")}</style><body>${html}<script>${safe(js, "script")}</script></body>`;
}
function Playground({ meta, initialData }: ToolComponentProps) {
  const focus = String(meta.preset?.focus ?? "html") as keyof typeof START;
  const [code, setCode] = useState(() => ({ ...START, ...(focus === "js" ? {} : { js: "" }), ...(initialData?.text ? { [focus]: initialData.text } : {}) }));
  const [shown, setShown] = useState({ doc: "", token: "" });
  const [log, setLog] = useState<string[]>([]);
  useEffect(() => {
    const id = setTimeout(() => {
      const token = crypto.randomUUID();
      setLog([]);
      setShown({ doc: page(code, token), token });
    }, 400);
    return () => clearTimeout(id);
  }, [code]);
  useEffect(() => {
    const hear = (e: MessageEvent) => {
      if (e.data?.token && e.data.token === shown.token) setLog((l) => [...l.slice(-199), `${e.data.kind === "log" ? "" : e.data.kind + ": "}${String(e.data.text).slice(0, 5000)}`]);
    };
    addEventListener("message", hear);
    return () => removeEventListener("message", hear);
  }, [shown.token]);
  const order = [focus, ...(["html", "css", "js"] as const).filter((k) => k !== focus)];
  return (
    <div className="studio-columns">
      <SectionCard title="Code">
        <div className="space-y-3">
          {order.map((k) => (
            <label key={k} className="block text-[12px] font-medium text-muted-foreground">
              {{ html: "HTML", css: "CSS", js: "JavaScript" }[k]}
              <textarea spellCheck={false} value={code[k]} onChange={(e) => setCode((c) => ({ ...c, [k]: e.target.value }))} className={TEXTAREA_CLS + " mt-1.5 min-h-[130px]"} />
            </label>
          ))}
        </div>
      </SectionCard>
      <SectionCard title="Preview, with no network access">
        <iframe title="Preview" sandbox="allow-scripts" srcDoc={shown.doc} className="min-h-[260px] w-full rounded-xl border border-black/10 bg-white" />
        <div className="mt-3 text-[12px] font-medium text-muted-foreground">Console</div>
        <pre aria-label="Console" className="mt-1.5 max-h-56 min-h-[60px] overflow-auto whitespace-pre-wrap rounded-xl border border-black/10 p-3 text-[12px]">{log.join("\n")}</pre>
      </SectionCard>
    </div>
  );
}

export function LiveTools(props: ToolComponentProps) {
  const { impl } = props.meta;
  return impl === "timer" ? <Timers {...props} /> : impl === "code-playground" ? <Playground {...props} /> : <RegionStudio {...props} />;
}
