import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  ArrowDownload16Regular,
  ArrowUpload16Regular,
  Checkmark16Regular,
  Copy16Regular,
  Send16Regular,
} from "@fluentui/react-icons";
import { cn } from "@/registry/antuikit/lib/utils";
import type { HandoffPayload } from "@/engines/types";

export function SectionCard({
  title,
  right,
  children,
  className,
}: {
  title?: string;
  right?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "studio-section min-w-0 overflow-hidden rounded-2xl border border-black/[0.06] dark:border-white/[0.08] bg-black/[0.02] dark:bg-white/[0.02] p-3.5",
        className,
      )}
    >
      {(title || right) && (
        <div className="section-header mb-2.5 flex flex-wrap items-center justify-between gap-2">
          {title ? <div className="min-w-0 truncate text-[12px] font-semibold text-foreground">{title}</div> : <span />}
          {right && <div className="section-actions">{right}</div>}
        </div>
      )}
      {children}
    </div>
  );
}

export function CopyButton({ value, label = "Copy" }: { value: string; label?: string }) {
  const [ok, setOk] = useState(false);
  const [failed, setFailed] = useState(false);
  return (
    <button
      type="button"
      disabled={!value}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(value);
          setOk(true);
          setFailed(false);
        } catch {
          setFailed(true);
        }
        setTimeout(() => {
          setOk(false);
          setFailed(false);
        }, 1600);
      }}
      className="inline-flex items-center gap-1.5 rounded-lg border border-black/[0.08] dark:border-white/[0.1] bg-white/80 dark:bg-white/[0.05] px-2.5 py-1.5 text-[11px] font-medium text-foreground hover:bg-black/[0.04] dark:hover:bg-white/[0.08]"
    >
      {ok ? <Checkmark16Regular className="text-[var(--ios-green)]" /> : <Copy16Regular />}
      <span>{ok ? "Copied" : failed ? "Copy failed" : label}</span>
    </button>
  );
}

export function PipeBar({
  targets,
  onPipe,
  getPayload,
}: {
  targets: { id: string; label: string }[];
  onPipe: (nextId: string, payload: HandoffPayload) => void;
  getPayload: () => HandoffPayload;
}) {
  if (!targets.length) return null;
  return (
    <div className="pipe-bar flex flex-wrap items-center gap-1.5 rounded-xl border border-black/[0.06] dark:border-white/[0.08] bg-black/[0.02] dark:bg-white/[0.02] px-3 py-2 text-[11px]">
      <span className="font-medium text-muted-foreground mr-1">Send to</span>
      {targets.map((t) => (
        <button
          key={t.id}
          type="button"
          onClick={() => onPipe(t.id, getPayload())}
          className="inline-flex items-center gap-1 rounded-md bg-white/90 dark:bg-white/[0.06] px-2 py-1 text-[11px] font-medium text-foreground border border-black/[0.07] dark:border-white/[0.08] hover:border-[var(--ios-blue)]"
        >
          <Send16Regular className="w-3 h-3 text-[var(--ios-blue)]" />
          <span>{t.label}</span>
        </button>
      ))}
    </div>
  );
}

export function FileDropZone({
  accept,
  multiple = false,
  label = "Drop files here or click to browse",
  hint,
  onFiles,
}: {
  accept?: string;
  multiple?: boolean;
  label?: string;
  hint?: string | null;
  onFiles: (files: File[]) => void;
}) {
  const [dragging, setDragging] = useState(false);
  return (
    <label
      tabIndex={0}
      role="button"
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          e.currentTarget.querySelector("input")?.click();
        }
      }}
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragging(false);
        const list = Array.from(e.dataTransfer.files);
        if (list.length) onFiles(multiple ? list : [list[0]]);
      }}
      className={cn(
        "studio-drop flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed p-6 text-center transition-colors",
        dragging
          ? "border-[var(--ios-blue)] bg-[var(--ios-blue)]/8"
          : "border-black/15 dark:border-white/15 bg-black/[0.015] dark:bg-white/[0.02] hover:bg-black/[0.03]",
      )}
    >
      <input
        type="file"
        accept={accept}
        multiple={multiple}
        className="hidden"
        onChange={(e) => {
          const list = Array.from(e.target.files ?? []);
          if (list.length) onFiles(list);
          e.target.value = "";
        }}
      />
      <ArrowUpload16Regular className="mb-2 w-5 h-5 text-[var(--ios-blue)]" />
      <div className="text-[12.5px] font-medium text-foreground">{label}</div>
      {hint && <div className="mt-1 text-[11px] text-muted-foreground">{hint}</div>}
    </label>
  );
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export function DownloadButton({ onClick, label }: { onClick: () => void; label: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex items-center gap-1.5 rounded-xl action-fill px-3.5 py-2 text-[12px] font-semibold shadow-sm hover:opacity-90"
    >
      <ArrowDownload16Regular />
      <span>{label}</span>
    </button>
  );
}

export function StatTile({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="stat-tile rounded-xl border border-black/[0.06] dark:border-white/[0.08] bg-white/80 dark:bg-white/[0.04] px-3 py-2.5">
      <div className="text-[10.5px] font-medium text-muted-foreground uppercase tracking-wide">{label}</div>
      <div className="mt-0.5 text-[15px] font-semibold tabular-nums text-foreground break-words">{value}</div>
    </div>
  );
}

export const INPUT_CLS =
  "min-w-0 w-full rounded-xl border border-black/[0.09] dark:border-white/[0.12] bg-white/90 dark:bg-white/[0.04] px-3 py-2 text-[12.5px] text-foreground outline-none focus:border-[var(--ios-blue)]";
export const RANGE_CLS = "min-w-0 w-full accent-[var(--ios-blue)] cursor-pointer";

export async function createSampleImageFile(name = "sample-ui.png"): Promise<File> {
  const c = document.createElement("canvas");
  c.width = 640;
  c.height = 380;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#0f172a";
  ctx.fillRect(0, 0, 640, 380);
  ctx.fillStyle = "#1e293b";
  ctx.beginPath();
  ctx.roundRect(28, 28, 584, 324, 16);
  ctx.fill();
  ctx.fillStyle = "#38bdf8";
  ctx.font = "bold 26px Inter, system-ui, sans-serif";
  ctx.fillText("Dropmill Local Studio", 56, 92);
  ctx.fillStyle = "#94a3b8";
  ctx.font = "16px Inter, system-ui, sans-serif";
  ctx.fillText("Client-side frame, filter & compression demo card", 56, 126);
  ctx.fillStyle = "#0A84FF";
  ctx.beginPath();
  ctx.roundRect(56, 168, 220, 120, 12);
  ctx.fill();
  ctx.fillStyle = "#30D158";
  ctx.beginPath();
  ctx.roundRect(300, 168, 260, 120, 12);
  ctx.fill();
  const blob = await new Promise<Blob>((r) => c.toBlob((b) => r(b!), "image/png"));
  return new File([blob], name, { type: "image/png" });
}
export const TEXTAREA_CLS = cn(INPUT_CLS, "font-mono leading-relaxed min-h-[140px]");
export const BTN_PRIMARY =
  "inline-flex items-center justify-center gap-1.5 rounded-xl action-fill px-3.5 py-2 text-[12px] font-semibold hover:opacity-90 disabled:opacity-40";
export const BTN_SECONDARY =
  "inline-flex items-center justify-center gap-1.5 rounded-xl border border-black/[0.08] dark:border-white/[0.1] bg-white/80 dark:bg-white/[0.05] px-3 py-1.5 text-[11.5px] font-medium text-foreground hover:bg-black/[0.04] dark:hover:bg-white/[0.09]";

export function useTextFile(file: File | undefined, onChange: (v: string) => void) {
  const [error, setError] = useState("");
  useEffect(() => {
    if (!file) return;
    let cancelled = false;
    file
      .text()
      .then((value) => {
        if (!cancelled) {
          setError("");
          onChange(value);
        }
      })
      .catch(() => {
        if (!cancelled) setError("Unable to read this file.");
      });
    return () => {
      cancelled = true;
    };
  }, [file, onChange]);
  return error;
}

export function SourceActions({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const ref = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File>();
  const error = useTextFile(file, onChange);
  return (
    <>
      {error && <span role="alert">{error}</span>}
      <input
        hidden
        ref={ref}
        type="file"
        onChange={(e) => {
          setFile(e.target.files?.[0]);
          e.target.value = "";
        }}
      />
      <button className={BTN_SECONDARY} onClick={() => ref.current?.click()}>
        <ArrowUpload16Regular />
        Open file
      </button>
      <button className={BTN_SECONDARY} disabled={!value} onClick={() => onChange("")}>
        Clear
      </button>
    </>
  );
}
