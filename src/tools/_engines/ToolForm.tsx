import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { ToolComponentProps } from "@/engines/types";
import { zipSync } from "fflate";
import type { Field, Form, Options, Result } from "./forms/types.ts";
import { BTN_PRIMARY, BTN_SECONDARY, CopyButton, DownloadButton, downloadBlob, FileDropZone, INPUT_CLS, PipeBar, RANGE_CLS, SectionCard, SourceActions, StatTile, TEXTAREA_CLS, useTextFile } from "./ui";

const PdfPages = lazy(() => import("./PdfPages"));
const isPdf = (b?: Blob) => b?.type === "application/pdf";

type Values = Record<string, string | boolean>;
const first = (f: Field) => {
  const v = typeof f.value === "function" ? f.value() : f.value;
  if (v !== undefined) return typeof v === "boolean" ? v : String(v);
  const c = f.choices?.[0];
  return f.type === "checkbox" ? false : f.type === "select" ? (Array.isArray(c) ? c[0] : (c ?? "")) : "";
};
export const initialValues = (fields: Field[] = []): Values => Object.fromEntries(fields.map((f) => [f.key, first(f)]));
export const toOptions = (values: Values): Options => Object.fromEntries(Object.entries(values).filter(([, v]) => v !== ""));
/** Shared tools name their options for AI callers. On a form, use the label the person sees. */
export const friendly = (message: string, fields: Field[] = []) =>
  message
    .replace(/options\.(\w+)/g, (_, key) => `“${fields.find((f) => f.key === key)?.label ?? key}”`)
    .replace(/ in input_text(?: or input_file)?|input_text or input_file/g, (m) => (m.startsWith(" ") ? "" : "some text"))
    .replace(/input_files?/g, "a file");

export function Fields({ fields, values, onChange }: { fields: Field[]; values: Values; onChange: (key: string, value: string | boolean) => void }) {
  return (
    <div className="grid grid-cols-1 @md:grid-cols-2 gap-3">
      {fields.map((f) => {
        const value = values[f.key];
        const set = (e: { target: { value: string } }) => onChange(f.key, e.target.value);
        const wide = f.type === "textarea" ? " @md:col-span-2" : "";
        if (f.type === "checkbox")
          return (
            <label key={f.key} className="flex items-center gap-2 text-[12.5px] text-foreground">
              <input type="checkbox" checked={Boolean(value)} onChange={(e) => onChange(f.key, e.target.checked)} /> {f.label}
            </label>
          );
        return (
          <label key={f.key} className={"block text-[12px] font-medium text-muted-foreground" + wide}>
            {f.label}
            {f.type === "range" && ` (${value})`}
            {f.type === "select" ? (
              <select value={String(value)} onChange={set} className={INPUT_CLS + " mt-1.5"}>
                {f.choices!.map((c) => {
                  const [v, label] = Array.isArray(c) ? c : [c, c];
                  return (
                    <option key={v} value={v}>
                      {label}
                    </option>
                  );
                })}
              </select>
            ) : f.type === "textarea" ? (
              <textarea value={String(value)} onChange={set} className={TEXTAREA_CLS + " mt-1.5 min-h-[90px]"} />
            ) : f.type === "color" ? (
              <input type="color" value={String(value)} onChange={set} className="mt-1.5 block h-9 w-full cursor-pointer rounded-lg" />
            ) : (
              <input type={f.type ?? "text"} value={String(value)} min={f.min} max={f.max} step={f.step ?? (f.type === "number" ? "any" : undefined)} placeholder={f.placeholder} autoComplete="off" onChange={set} className={f.type === "range" ? RANGE_CLS + " mt-1.5 block" : INPUT_CLS + " mt-1.5"} />
            )}
          </label>
        );
      })}
    </div>
  );
}

function FilePreviews({ files }: { files: NonNullable<Result["files"]> }) {
  const [urls, setUrls] = useState<string[]>([]);
  const images = useMemo(() => files.filter((f) => /^(image|audio)\//.test(f.blob.type)).slice(0, 6), [files]);
  const pdf = files.find((f) => isPdf(f.blob));
  useEffect(() => {
    const list = images.map((f) => URL.createObjectURL(f.blob));
    setUrls(list);
    return () => list.forEach((u) => URL.revokeObjectURL(u));
  }, [images]);
  const size = (n: number) => (n < 1024 ? `${n} B` : n < 1048576 ? `${(n / 1024).toFixed(1)} KB` : `${(n / 1048576).toFixed(1)} MB`);
  return (
    <div className="space-y-3">
      {urls.length > 0 && (
        <div className={"grid gap-3 " + (urls.length > 1 ? "grid-cols-2" : "grid-cols-1")}>
          {urls.map((u, i) => images[i]?.blob.type.startsWith("audio/") ? <audio key={u} controls loop src={u} className="w-full" /> : (
            <div key={u} className="checkerboard rounded-xl border border-black/10 p-2">
              <img src={u} alt={images[i]?.name ?? "Result"} className="mx-auto max-h-80 object-contain" />
            </div>
          ))}
        </div>
      )}
      {pdf && (
        <Suspense fallback={null}>
          <PdfPages blob={pdf.blob} title={pdf.name} />
        </Suspense>
      )}
      <ul className="space-y-1 text-[12px]">
        {files.slice(0, 50).map((f) => (
          <li key={f.name} className="flex justify-between gap-3">
            <span className="truncate">{f.name}</span>
            <span className="tabular-nums text-muted-foreground">{size(f.blob.size)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export async function saveFiles(files: NonNullable<Result["files"]>, name: string) {
  if (files.length === 1) return downloadBlob(files[0].blob, files[0].name);
  const entries: Record<string, Uint8Array> = {};
  for (const f of files) {
    const [, stem, ext] = /^(.*?)(\.[^.]*)?$/s.exec(f.name)!;
    let key = f.name;
    for (let i = 2; Object.hasOwn(entries, key); i++) key = `${stem} (${i})${ext ?? ""}`;
    entries[key] = new Uint8Array(await f.blob.arrayBuffer());
  }
  downloadBlob(new Blob([zipSync(entries, { level: 0 }) as BlobPart], { type: "application/zip" }), name + ".zip");
}

export function ToolForm({ meta, initialData, onPipe, form }: ToolComponentProps & { form: Form }) {
  const { fields = [] } = form;
  const usesText = form.input === "text" || form.input === "both";
  const usesFiles = form.input === "files" || form.input === "both";
  const [text, setText] = useState(initialData?.text ?? form.sample ?? "");
  const [files, setFiles] = useState<File[]>(usesFiles ? (initialData?.files ?? []) : []);
  const [values, setValues] = useState(() => initialValues(fields));
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const latest = useRef(0);
  const fileError = useTextFile(usesText && !usesFiles ? initialData?.files?.[0] : undefined, setText);
  // A folder of photos should not be processed again on every slider move.
  const action = form.action ?? (files.length > 1 ? "Process files" : undefined);
  const waiting = form.input === "files" && !files.length;

  const run = useCallback(async () => {
    const ticket = ++latest.current;
    setBusy(true);
    try {
      const next = await form.run({ text, files, o: toOptions(values) });
      if (ticket === latest.current) setResult(next), setError("");
    } catch (e) {
      if (ticket === latest.current) setResult(null), setError(friendly(e instanceof Error ? e.message : "This did not work.", fields));
    } finally {
      if (ticket === latest.current) setBusy(false);
    }
  }, [form, text, files, values]);

  useEffect(() => {
    // Anything on screen belongs to the previous input, so late results are dropped.
    latest.current++;
    setBusy(false);
    if (waiting || action || (form.input === "text" && !text && !fields.some((f) => f.type === "textarea"))) {
      setResult(null);
      setError("");
      return;
    }
    const wait = setTimeout(run, usesFiles ? 250 : 120);
    const tick = form.ticks ? setInterval(run, 1000) : undefined;
    return () => {
      clearTimeout(wait);
      clearInterval(tick);
    };
  }, [run, waiting, action]);

  const source = files.find((f) => isPdf(f) || /\.pdf$/i.test(f.name));
  const output = result?.text ?? result?.rows?.map(([k, v]) => `${k}: ${v}`).join("\n") ?? "";
  const pipes = result?.files?.some((f) => f.blob.type.startsWith("image/"))
    ? [{ id: "images-to-pdf", label: "Image to PDF" }, { id: "image-compress", label: "Compress" }, { id: "offline-ocr", label: "Extract text" }]
    : result?.files?.some((f) => isPdf(f.blob))
      ? [{ id: "pdf-merge", label: "Merge PDFs" }, { id: "pdf-compress", label: "Compress" }, { id: "pdf-to-images", label: "Export images" }]
      : result?.text
      ? [{ id: "json-formatter", label: "JSON Formatter" }, { id: "word-counter", label: "Word Counter" }, { id: "text-to-pdf", label: "Text to PDF" }, { id: "qr-generator", label: "QR Code" }]
      : [];
  return (
    <div className="space-y-4">
      <div className={usesText && form.input === "text" ? "editor-pair" : "studio-columns"}>
        <SectionCard title={usesText ? (form.label ?? "Source") : usesFiles ? "Files and options" : "Options"} right={usesText ? <SourceActions value={text} onChange={setText} /> : undefined}>
          <div className="space-y-3">
            {usesFiles && (
              <FileDropZone accept={form.accept} multiple={form.multiple} label={files.length ? files.map((f) => f.name).slice(0, 4).join(", ") + (files.length > 4 ? ` and ${files.length - 4} more` : "") : form.multiple ? "Choose or drop files" : "Choose or drop a file"} hint={meta.hint} onFiles={(list) => setFiles((now) => (form.multiple ? [...now, ...list] : list.slice(0, 1)))} />
            )}
            {usesFiles && files.length > 0 && form.multiple && (
              <button type="button" className={BTN_SECONDARY} onClick={() => setFiles([])}>
                Clear files
              </button>
            )}
            {usesText && <textarea aria-label={form.label ?? "Source"} spellCheck={false} value={text} onChange={(e) => setText(e.target.value)} className={TEXTAREA_CLS} />}
            {fields.length > 0 && <Fields fields={fields} values={values} onChange={(key, value) => setValues((v) => ({ ...v, [key]: value }))} />}
            {(action || form.again) && (
              <button type="button" className={action ? BTN_PRIMARY : BTN_SECONDARY} disabled={busy || waiting} onClick={run}>
                {busy ? "Working…" : (action ?? form.again)}
              </button>
            )}
          </div>
        </SectionCard>
        <SectionCard
          title="Result"
          right={
            <div className="flex flex-wrap gap-2">
              {output && <CopyButton value={output} />}
              {result?.files?.length ? <DownloadButton label={result.files.length > 1 ? "Download all" : "Download"} onClick={() => void saveFiles(result.files!, meta.id)} /> : null}
              {result?.text && !result.files?.length && <DownloadButton label="Download" onClick={() => downloadBlob(new Blob([result.text!], { type: "text/plain" }), meta.id + ".txt")} />}
            </div>
          }
        >
          {error || fileError ? (
            <div className="editor-surface text-[var(--ios-red)]" role="alert">
              {fileError || error}
            </div>
          ) : result ? (
            <div className="space-y-3">
              {result.summary && (
                <p role="status" className="text-[12.5px] text-secondary">
                  {result.summary}
                </p>
              )}
              {result.css !== undefined && (
                <div className="flex min-h-[200px] items-center justify-center rounded-xl bg-[#e6e9ef] p-8">
                  <style>{result.css}</style>
                  <div className="preview flex min-h-[110px] min-w-[190px] items-center justify-center text-lg font-semibold">Dropmill</div>
                </div>
              )}
              {result.rows && (
                <div className="grid grid-cols-1 @md:grid-cols-2 gap-2.5">
                  {result.rows.map(([k, v]) => (
                    <StatTile key={k} label={k} value={v} />
                  ))}
                </div>
              )}
              {result.files && <FilePreviews files={result.files} />}
              {result.text !== undefined && <textarea aria-label="Transformed output" readOnly value={result.text} className={TEXTAREA_CLS} />}
            </div>
          ) : (
            <div className="editor-surface flex min-h-[200px] items-center justify-center p-6 text-center text-[13px] text-secondary">{busy ? "Working…" : waiting ? "Choose a file to start." : action ? `Fill in the options, then press ${action}.` : "Enter something to see the result."}</div>
          )}
          {source && !result?.files?.some((f) => isPdf(f.blob)) && (
            <Suspense fallback={null}>
              <PdfPages blob={source} title={source.name} />
            </Suspense>
          )}
        </SectionCard>
      </div>
      <PipeBar targets={pipes.filter((p) => p.id !== meta.id)} onPipe={onPipe} getPayload={() => (result?.files ? { files: result.files.map((f) => new File([f.blob], f.name, { type: f.blob.type })) } : { text: result?.text })} />
    </div>
  );
}
