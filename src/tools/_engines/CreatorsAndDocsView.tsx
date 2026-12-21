import { VoiceStudio } from "./VoiceStudio";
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
  RANGE_CLS,
  SectionCard,
  StatTile,
  TEXTAREA_CLS,
} from "./ui";

interface ExpEntry {
  id: string;
  role: string;
  company: string;
  dates: string;
  bullets: string;
}

const PASSPORT_PRESETS: Record<string, { label: string; ratio: number; mm: string }> = {
  us: { label: "US Passport / Visa (2×2 in)", ratio: 1, mm: "51×51 mm" },
  schengen: { label: "India / Schengen / UK (35×45 mm)", ratio: 35 / 45, mm: "35×45 mm" },
  canada: { label: "Canada ID (50×70 mm)", ratio: 50 / 70, mm: "50×70 mm" },
};

function ResumeBuilder({ initialText }: { initialText?: string }) {
  const [name, setName] = useState("Alex Rivera");
  const [headline, setHeadline] = useState("Senior Product Engineer");
  const [contact, setContact] = useState("alex@example.com · github.com/alexrivera · San Francisco, CA");
  const [summary, setSummary] = useState(
    initialText ||
      "8+ years building privacy-first web applications, design systems, and zero-latency browser engines.",
  );
  const [skills, setSkills] = useState(
    "TypeScript, React 19, WebAssembly, Canvas, WebAudio, Node.js, PostgreSQL, Tailwind CSS",
  );
  const [education, setEducation] = useState("B.S. Computer Science — University of California (2018)");
  const [experiences, setExperiences] = useState<ExpEntry[]>([
    {
      id: "1",
      role: "Staff Frontend Engineer",
      company: "Dropmill Labs",
      dates: "2023 – Present",
      bullets:
        "• Architected local-first browser suite running 560+ tools offline.\n• Reduced bundle cold-start by 64% using lazy chunk federation.",
    },
    {
      id: "2",
      role: "Software Engineer",
      company: "Cloudless Inc.",
      dates: "2020 – 2023",
      bullets:
        "• Built WebRTC peer-to-peer file drop and canvas media pipelines.\n• Led WCAG AAA accessibility audit across 40+ components.",
    },
  ]);

  const printResume = () => {
    const win = window.open("", "_blank");
    if (!win) return;
    const expHtml = experiences
      .map(
        (e) =>
          `<div style="margin-bottom:12px"><div style="display:flex;justify-content:space-between;font-weight:600"><span>${e.role} — ${e.company}</span><span>${e.dates}</span></div><div style="white-space:pre-line;font-size:13px;color:#333;margin-top:4px">${e.bullets}</div></div>`,
      )
      .join("");
    win.document.write(
      `<!doctype html><html><head><title>${name} — Resume</title><style>body{font-family:Inter,Arial,sans-serif;max-width:780px;margin:32px auto;color:#111;line-height:1.45}h1{margin:0;font-size:26px}h2{font-size:13px;text-transform:uppercase;letter-spacing:.08em;border-bottom:1px solid #ddd;padding-bottom:4px;margin:18px 0 8px}</style></head><body><h1>${name}</h1><div style="color:#444;font-size:14px;margin-top:2px">${headline}</div><div style="color:#666;font-size:12.5px;margin-top:4px">${contact}</div><h2>Summary</h2><p style="font-size:13.5px">${summary}</p><h2>Experience</h2>${expHtml}<h2>Skills</h2><p style="font-size:13.5px">${skills}</p><h2>Education</h2><p style="font-size:13.5px">${education}</p></body></html>`,
    );
    win.document.close();
    win.print();
  };

  return (
    <div className="studio-columns">
      <SectionCard title="Candidate details & experience">
        <div className="space-y-4">
          <div className="grid grid-cols-1 @md:grid-cols-2 gap-3">
            <label className="block">
              <span className="mb-1 block text-[11.5px] font-medium text-muted-foreground">Full Name</span>
              <input value={name} onChange={(e) => setName(e.target.value)} className={INPUT_CLS} />
            </label>
            <label className="block">
              <span className="mb-1 block text-[11.5px] font-medium text-muted-foreground">Headline</span>
              <input value={headline} onChange={(e) => setHeadline(e.target.value)} className={INPUT_CLS} />
            </label>
          </div>
          <label className="block">
            <span className="mb-1 block text-[11.5px] font-medium text-muted-foreground">Contact Line</span>
            <input value={contact} onChange={(e) => setContact(e.target.value)} className={INPUT_CLS} />
          </label>
          <label className="block">
            <span className="mb-1 block text-[11.5px] font-medium text-muted-foreground">Professional Summary</span>
            <textarea value={summary} onChange={(e) => setSummary(e.target.value)} className={TEXTAREA_CLS + " min-h-[96px]"} />
          </label>
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[12px] font-semibold text-foreground">Experience Entries</span>
              <button
                type="button"
                onClick={() =>
                  setExperiences((p) => [
                    ...p,
                    {
                      id: String(Date.now()),
                      role: "Role Title",
                      company: "Company",
                      dates: "2024 – Present",
                      bullets: "• Key achievement",
                    },
                  ])
                }
                className={BTN_SECONDARY}
              >
                + Add Role
              </button>
            </div>
            {experiences.map((exp, idx) => (
              <div key={exp.id} className="rounded-xl border border-black/[0.06] dark:border-white/[0.08] p-3 space-y-2">
                <div className="grid grid-cols-1 @md:grid-cols-3 gap-2">
                  <input
                    value={exp.role}
                    onChange={(e) =>
                      setExperiences((p) => p.map((x, i) => (i === idx ? { ...x, role: e.target.value } : x)))
                    }
                    className={INPUT_CLS}
                    placeholder="Role"
                  />
                  <input
                    value={exp.company}
                    onChange={(e) =>
                      setExperiences((p) => p.map((x, i) => (i === idx ? { ...x, company: e.target.value } : x)))
                    }
                    className={INPUT_CLS}
                    placeholder="Company"
                  />
                  <input
                    value={exp.dates}
                    onChange={(e) =>
                      setExperiences((p) => p.map((x, i) => (i === idx ? { ...x, dates: e.target.value } : x)))
                    }
                    className={INPUT_CLS}
                    placeholder="Dates"
                  />
                </div>
                <textarea
                  value={exp.bullets}
                  onChange={(e) =>
                    setExperiences((p) => p.map((x, i) => (i === idx ? { ...x, bullets: e.target.value } : x)))
                  }
                  className={TEXTAREA_CLS + " min-h-[72px]"}
                />
              </div>
            ))}
          </div>
          <div className="grid grid-cols-1 @md:grid-cols-2 gap-3">
            <label className="block">
              <span className="mb-1 block text-[11.5px] font-medium text-muted-foreground">Skills</span>
              <input value={skills} onChange={(e) => setSkills(e.target.value)} className={INPUT_CLS} />
            </label>
            <label className="block">
              <span className="mb-1 block text-[11.5px] font-medium text-muted-foreground">Education</span>
              <input value={education} onChange={(e) => setEducation(e.target.value)} className={INPUT_CLS} />
            </label>
          </div>
        </div>
      </SectionCard>

      <SectionCard
        title="Live ATS resume preview"
        right={
          <div className="flex flex-wrap gap-2">
            <DownloadButton
              label="Backup JSON"
              onClick={() =>
                downloadBlob(
                  new Blob(
                    [JSON.stringify({ name, headline, contact, summary, skills, education, experiences }, null, 2)],
                    { type: "application/json" },
                  ),
                  "resume-backup.json",
                )
              }
            />
            <DownloadButton label="Print / Save ATS PDF" onClick={printResume} />
          </div>
        }
      >
        <div className="editor-surface bg-white text-slate-900 p-6 space-y-4">
          <div>
            <div className="text-[22px] font-bold tracking-tight text-slate-950">{name}</div>
            <div className="text-[13.5px] font-medium text-slate-700">{headline}</div>
            <div className="mt-0.5 text-[12px] text-slate-500">{contact}</div>
          </div>
          <div>
            <div className="border-b border-slate-200 pb-1 text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Summary
            </div>
            <p className="mt-1.5 text-[13px] leading-relaxed text-slate-700">{summary}</p>
          </div>
          <div>
            <div className="border-b border-slate-200 pb-1 text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Experience
            </div>
            <div className="mt-2 space-y-3">
              {experiences.map((e) => (
                <div key={e.id}>
                  <div className="flex flex-wrap justify-between gap-2 text-[13px] font-semibold text-slate-900">
                    <span>
                      {e.role} — {e.company}
                    </span>
                    <span className="text-[12px] font-normal text-slate-500">{e.dates}</span>
                  </div>
                  <div className="mt-1 whitespace-pre-line text-[12.5px] leading-relaxed text-slate-700">{e.bullets}</div>
                </div>
              ))}
            </div>
          </div>
          <div>
            <div className="border-b border-slate-200 pb-1 text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Skills
            </div>
            <p className="mt-1.5 text-[12.5px] text-slate-700">{skills}</p>
          </div>
          <div>
            <div className="border-b border-slate-200 pb-1 text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Education
            </div>
            <p className="mt-1.5 text-[12.5px] text-slate-700">{education}</p>
          </div>
        </div>
      </SectionCard>
    </div>
  );
}

function PassportPhotoMaker({ initialFile }: { initialFile?: File }) {
  const [file, setFile] = useState<File | null>(initialFile ?? null);
  const [presetKey, setPresetKey] = useState("us");
  const [zoom, setZoom] = useState(1.1);
  const [offsetY, setOffsetY] = useState(0);
  const [sheetUrl, setSheetUrl] = useState("");
  const [singleUrl, setSingleUrl] = useState("");
  const activePreset = PASSPORT_PRESETS[presetKey] || PASSPORT_PRESETS.us;

  useEffect(() => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const p = PASSPORT_PRESETS[presetKey] || PASSPORT_PRESETS.us;
      const singleW = 600;
      const singleH = Math.round(600 / p.ratio);
      const sc = document.createElement("canvas");
      sc.width = singleW;
      sc.height = singleH;
      const sctx = sc.getContext("2d")!;
      sctx.fillStyle = "#ffffff";
      sctx.fillRect(0, 0, singleW, singleH);

      const scale = Math.max(singleW / img.naturalWidth, singleH / img.naturalHeight) * zoom;
      const dw = img.naturalWidth * scale;
      const dh = img.naturalHeight * scale;
      sctx.drawImage(img, (singleW - dw) / 2, (singleH - dh) / 2 + offsetY * 3, dw, dh);
      setSingleUrl(sc.toDataURL("image/png"));

      // Tile onto standard 4×6 inch (1800×1200 @ 300 DPI) printable sheet
      const sheet = document.createElement("canvas");
      sheet.width = 1800;
      sheet.height = 1200;
      const ctx = sheet.getContext("2d")!;
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, 1800, 1200);
      const photoW = Math.round(520 * p.ratio);
      const photoH = 520;
      const cols = Math.floor(1700 / (photoW + 36));
      const rows = 2;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const x = 60 + c * (photoW + 36);
          const y = 60 + r * (photoH + 40);
          ctx.drawImage(sc, x, y, photoW, photoH);
          ctx.strokeStyle = "#cbd5e1";
          ctx.lineWidth = 2;
          ctx.strokeRect(x, y, photoW, photoH);
        }
      }
      setSheetUrl(sheet.toDataURL("image/png"));
    };
    img.src = url;
    return () => URL.revokeObjectURL(url);
  }, [file, presetKey, zoom, offsetY]);

  return (
    <div className="studio-columns">
      <SectionCard title="Portrait photo & format">
        <div className="voice-input">
          <FileDropZone
            accept="image/*"
            label={file ? file.name : "Drop portrait photo to format for Passport / Visa"}
            hint="PNG, JPEG or WebP · Centered cover crop on white backdrop"
            onFiles={(f) => setFile(f[0])}
          />
          <div>
            <div className="mb-1.5 text-[12px] font-medium text-muted-foreground">Country / ID standard</div>
            <div className="flex flex-wrap gap-1.5">
              {Object.entries(PASSPORT_PRESETS).map(([k, v]) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setPresetKey(k)}
                  className={presetKey === k ? BTN_PRIMARY : BTN_SECONDARY}
                >
                  {v.label}
                </button>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-1 @md:grid-cols-2 gap-3">
            <label className="block text-[12.5px] font-medium text-foreground">
              Zoom ({zoom.toFixed(2)}×)
              <input
                type="range"
                min={1}
                max={2.5}
                step={0.05}
                value={zoom}
                disabled={!file}
                onChange={(e) => setZoom(Number(e.target.value))}
                className={RANGE_CLS + " mt-1.5 block"}
              />
            </label>
            <label className="block text-[12.5px] font-medium text-foreground">
              Vertical framing ({offsetY})
              <input
                type="range"
                min={-80}
                max={80}
                value={offsetY}
                disabled={!file}
                onChange={(e) => setOffsetY(Number(e.target.value))}
                className={RANGE_CLS + " mt-1.5 block"}
              />
            </label>
          </div>
          <p className="text-xs leading-relaxed text-secondary">
            Formats your portrait locally at {activePreset.mm} and tiles multiple copies onto a 4×6 in (1800×1200 px @ 300 DPI) printable sheet.
          </p>
        </div>
      </SectionCard>

      <SectionCard
        title={singleUrl ? `Preview (${activePreset.mm}) & 4×6 Sheet` : "Cutout & 4×6 print sheet"}
        right={
          singleUrl && sheetUrl ? (
            <div className="flex flex-wrap gap-2">
              <DownloadButton
                label="PNG"
                onClick={() =>
                  fetch(singleUrl)
                    .then((r) => r.blob())
                    .then((b) => downloadBlob(b, `passport-${presetKey}.png`))
                }
              />
              <DownloadButton
                label="Print Sheet"
                onClick={() =>
                  fetch(sheetUrl)
                    .then((r) => r.blob())
                    .then((b) => downloadBlob(b, `passport-4x6-${presetKey}.png`))
                }
              />
            </div>
          ) : null
        }
      >
        {singleUrl && sheetUrl ? (
          <div className="space-y-4">
            <div>
              <div className="mb-1.5 text-[12px] font-medium text-muted-foreground">Single Cutout ({activePreset.mm})</div>
              <div className="rounded-xl border border-black/10 dark:border-white/10 bg-black/[0.02] dark:bg-white/[0.02] p-3">
                <img
                  src={singleUrl}
                  alt="Single passport"
                  className="mx-auto max-h-52 rounded-lg border border-black/10"
                />
              </div>
            </div>
            <div>
              <div className="mb-1.5 text-[12px] font-medium text-muted-foreground">4×6 in (300 DPI) Printable Sheet</div>
              <img src={sheetUrl} alt="4x6 print sheet" className="w-full max-h-72 object-contain rounded-xl border border-black/10" />
            </div>
          </div>
        ) : (
          <div className="flex flex-1 flex-col justify-between gap-4">
            <div className="grid grid-cols-1 @md:grid-cols-3 gap-2.5">
              <StatTile label="Cutout Size" value={activePreset.mm} />
              <StatTile label="Print Sheet" value="4×6 in" />
              <StatTile label="Resolution" value="300 DPI" />
            </div>
            <div className="editor-surface flex flex-1 min-h-[220px] items-center justify-center p-6 text-center text-[13px] text-secondary">
              Select or drop a portrait photo on the left to preview the single cutout and 4×6 print sheet.
            </div>
          </div>
        )}
      </SectionCard>
    </div>
  );
}

function EmailSignatureBuilder() {
  const [name, setName] = useState("Jordan Lee");
  const [role, setRole] = useState("Head of Product Design");
  const [company, setCompany] = useState("Dropmill Studio");
  const [email, setEmail] = useState("jordan@dropmill.local");
  const [phone, setPhone] = useState("+1 (415) 555-0194");
  const [site, setSite] = useState("https://dropmill.local");
  const [accent, setAccent] = useState("#0A84FF");

  const html = `<table cellpadding="0" cellspacing="0" style="font-family:Inter,Arial,sans-serif;font-size:13px;color:#111827;line-height:1.45"><tr><td style="border-left:4px solid ${accent};padding-left:14px"><div style="font-size:15px;font-weight:700">${name}</div><div style="color:#4b5563">${role} · <strong>${company}</strong></div><div style="margin-top:6px;font-size:12px"><a href="mailto:${email}" style="color:${accent};text-decoration:none">${email}</a> · ${phone}<br/><a href="${site}" style="color:${accent};text-decoration:none">${site}</a></div></td></tr></table>`;

  return (
    <div className="studio-columns">
      <SectionCard title="Signature details">
        <div className="grid grid-cols-1 @md:grid-cols-2 gap-3">
          <label className="block">
            <span className="mb-1 block text-[11.5px] font-medium text-muted-foreground">Full Name</span>
            <input value={name} onChange={(e) => setName(e.target.value)} className={INPUT_CLS} />
          </label>
          <label className="block">
            <span className="mb-1 block text-[11.5px] font-medium text-muted-foreground">Role</span>
            <input value={role} onChange={(e) => setRole(e.target.value)} className={INPUT_CLS} />
          </label>
          <label className="block">
            <span className="mb-1 block text-[11.5px] font-medium text-muted-foreground">Company</span>
            <input value={company} onChange={(e) => setCompany(e.target.value)} className={INPUT_CLS} />
          </label>
          <label className="block">
            <span className="mb-1 block text-[11.5px] font-medium text-muted-foreground">Email</span>
            <input value={email} onChange={(e) => setEmail(e.target.value)} className={INPUT_CLS} />
          </label>
          <label className="block">
            <span className="mb-1 block text-[11.5px] font-medium text-muted-foreground">Phone</span>
            <input value={phone} onChange={(e) => setPhone(e.target.value)} className={INPUT_CLS} />
          </label>
          <label className="block">
            <span className="mb-1 block text-[11.5px] font-medium text-muted-foreground">Website</span>
            <input value={site} onChange={(e) => setSite(e.target.value)} className={INPUT_CLS} />
          </label>
          <label className="block @md:col-span-2">
            <span className="mb-1 block text-[11.5px] font-medium text-muted-foreground">Accent Color</span>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={accent}
                onChange={(e) => setAccent(e.target.value)}
                className="h-9 w-14 rounded-lg cursor-pointer"
              />
              <input value={accent} onChange={(e) => setAccent(e.target.value)} className={INPUT_CLS + " font-mono"} />
            </div>
          </label>
        </div>
      </SectionCard>
      <SectionCard
        title="Gmail / Outlook Rich Preview"
        right={
          <div className="flex gap-2">
            <CopyButton value={html} label="Copy HTML" />
            <button
              type="button"
              className={BTN_PRIMARY}
              onClick={() => {
                const item = new ClipboardItem({
                  "text/html": new Blob([html], { type: "text/html" }),
                  "text/plain": new Blob([`${name}\n${role} · ${company}\n${email} | ${phone}`], {
                    type: "text/plain",
                  }),
                });
                navigator.clipboard?.write([item]).catch(() => navigator.clipboard?.writeText(html));
              }}
            >
              Copy Rich Signature
            </button>
          </div>
        }
      >
        <div className="space-y-4">
          <div className="rounded-xl border border-black/10 bg-white p-6" dangerouslySetInnerHTML={{ __html: html }} />
          <div>
            <div className="mb-1.5 text-[11.5px] font-medium text-muted-foreground">HTML Markup</div>
            <textarea readOnly value={html} className={TEXTAREA_CLS + " min-h-[120px]"} />
          </div>
        </div>
      </SectionCard>
    </div>
  );
}

function Teleprompter({ initialText, onPipe }: { initialText?: string; onPipe: ToolComponentProps["onPipe"] }) {
  const [script, setScript] = useState(
    initialText ||
      "Welcome back everyone.\n\nToday we are exploring how local-first tools run directly inside your browser without uploading files to a cloud server.\n\nNotice how smooth the pacing feels when you adjust reading speed or mirror the screen.",
  );
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(42);
  const [fontSize, setFontSize] = useState(28);
  const [mirrored, setMirrored] = useState(false);
  const viewportRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      if (viewportRef.current) viewportRef.current.scrollTop += speed * dt;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, speed]);

  return (
    <div className="space-y-4">
      <div className="studio-columns">
        <SectionCard title="Script & playback controls">
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <button type="button" onClick={() => setPlaying((p) => !p)} className={BTN_PRIMARY}>
              {playing ? "Pause Scroll" : "Start Prompter"}
            </button>
            <button
              type="button"
              onClick={() => {
                if (viewportRef.current) viewportRef.current.scrollTop = 0;
              }}
              className={BTN_SECONDARY}
            >
              Reset Top
            </button>
            <button type="button" onClick={() => setMirrored((m) => !m)} className={mirrored ? BTN_PRIMARY : BTN_SECONDARY}>
              Mirror Flip
            </button>
            <button type="button" onClick={() => viewportRef.current?.requestFullscreen?.()} className={BTN_SECONDARY}>
              Fullscreen
            </button>
          </div>
          <div className="grid grid-cols-1 @md:grid-cols-2 gap-3 mb-3">
            <label className="block text-[12.5px] font-medium text-foreground">
              Scroll Speed ({speed} px/s)
              <input
                type="range"
                min={10}
                max={140}
                value={speed}
                onChange={(e) => setSpeed(Number(e.target.value))}
                className={RANGE_CLS + " mt-1.5 block"}
              />
            </label>
            <label className="block text-[12.5px] font-medium text-foreground">
              Font Size ({fontSize}px)
              <input
                type="range"
                min={18}
                max={56}
                value={fontSize}
                onChange={(e) => setFontSize(Number(e.target.value))}
                className={RANGE_CLS + " mt-1.5 block"}
              />
            </label>
          </div>
          <textarea value={script} onChange={(e) => setScript(e.target.value)} className={TEXTAREA_CLS + " min-h-[240px]"} />
        </SectionCard>
        <SectionCard title="Prompter stage">
          <div
            ref={viewportRef}
            style={{ fontSize, transform: mirrored ? "scaleX(-1)" : undefined }}
            className="min-h-[340px] flex-1 overflow-y-auto rounded-2xl bg-black p-6 text-white font-semibold leading-relaxed"
          >
            {script.split("\n").map((line, i) => (
              <p key={i} className="mb-4">
                {line}
              </p>
            ))}
            <div className="h-32" />
          </div>
        </SectionCard>
      </div>
      <PipeBar
        targets={[{ id: "word-counter", label: "Word Count & Timing" }]}
        onPipe={onPipe}
        getPayload={() => ({ text: script })}
      />
    </div>
  );
}

export function CreatorsAndDocsView(props: ToolComponentProps) {
  const { meta, initialData, onPipe } = props;
  if (meta.impl === "resume-builder") return <ResumeBuilder initialText={initialData?.text} />;
  if (meta.impl === "passport-photo") return <PassportPhotoMaker initialFile={initialData?.files?.[0]} />;
  if (meta.impl === "email-signature-generator") return <EmailSignatureBuilder />;
  if (meta.impl === "teleprompter") return <Teleprompter initialText={initialData?.text} onPipe={onPipe} />;
  return <VoiceStudio {...props} />;
}
