import { useEffect, useRef, useState } from "react";
import { ArrowRight16Regular, CheckmarkCircle16Regular, Dismiss16Regular, DocumentArrowUp20Regular } from "@fluentui/react-icons";
import { getTool, toolsForKind, type ToolEntry } from "@/catalog/tools";
import { detectFile, formatBytes, type DetectedFile } from "@/lib/sniffer";
import { WidgetHeader } from "@/motion/widget";
import { FolderOpen } from "lucide-react";
import type { HandoffPayload } from "@/engines/types";

export function SmartDropBento({
  onLaunchTool,
}: {
  onLaunchTool: (tool: ToolEntry, payload: HandoffPayload) => void;
}) {
  const [dragging, setDragging] = useState(false);
  const [sniffs, setSniffs] = useState<DetectedFile[]>([]);
  const [quickMsg, setQuickMsg] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFiles = async (list: File[]) => {
    if (!list.length) return;
    setQuickMsg(null);
    const results = await Promise.all(list.slice(0, 12).map(detectFile));
    setSniffs(results);
  };

  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const files = Array.from(e.clipboardData?.files ?? []);
      if (files.length) {
        e.preventDefault();
        handleFiles(files);
      }
    };
    window.addEventListener("paste", onPaste);
    return () => window.removeEventListener("paste", onPaste);
  }, []);

  const primary = sniffs[0];
  const matches = primary ? toolsForKind(primary.kind, sniffs.length > 1) : [];

  const quickStripExif = async () => {
    if (!primary || primary.kind !== "image") return;
    const url = URL.createObjectURL(primary.file);
    try {
      const img = await new Promise<HTMLImageElement>((res, rej) => {
        const el = new Image();
        el.onload = () => res(el);
        el.onerror = rej;
        el.src = url;
      });
      const c = document.createElement("canvas");
      c.width = img.naturalWidth;
      c.height = img.naturalHeight;
      c.getContext("2d")?.drawImage(img, 0, 0);
      const blob = await new Promise<Blob | null>((r) => c.toBlob(r, "image/jpeg", 0.92));
      if (blob) {
        const outUrl = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = outUrl;
        a.download = `clean-${primary.file.name.replace(/\.[^.]+$/, "")}.jpg`;
        a.click();
        setTimeout(() => URL.revokeObjectURL(outUrl), 1000);
        setQuickMsg(`EXIF stripped (${formatBytes(blob.size)})`);
      }
    } finally {
      URL.revokeObjectURL(url);
    }
  };

  return (
    <div className={dragging ? "drop-zone dragging" : "drop-zone"}>
      <input
        ref={inputRef}
        type="file"
        multiple
        className="hidden"
        onChange={(e) => { handleFiles(Array.from(e.target.files ?? [])); e.target.value = ""; }}
      />
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          handleFiles(Array.from(e.dataTransfer.files ?? []));
        }}
        className="flex h-full flex-col justify-between"
      >
        {primary && <WidgetHeader
          icon={<DocumentArrowUp20Regular />}
          tint="var(--ios-blue)"
          title="Suggested tools"
          subtitle="Choose a tool to continue"
          extra={
              <button
                type="button"
                aria-label="Clear files"
                onClick={() => {
                  setSniffs([]);
                  setQuickMsg(null);
                }}
                className="grid size-6 cursor-pointer place-items-center rounded-md text-tertiary hover:bg-fill-tertiary hover:text-heading"
              >
                <Dismiss16Regular />
              </button>
          }
        />}

        {!primary ? (
          <button type="button" className="drop-target" onClick={() => inputRef.current?.click()}>
            <strong>{dragging ? "Release to see matching tools" : "Drop files here"}</strong>
            <span>We’ll suggest tools based on your files.</span>
            <span className="drop-actions"><b><FolderOpen size={17}/>Browse files</b> or paste with <kbd>{/Mac/.test(navigator.platform) ? "⌘ V" : "Ctrl V"}</kbd></span>
            <img src="/folder.svg" alt="" />
          </button>
        ) : (
          <div className="my-2.5 flex flex-1 flex-col justify-between gap-2 overflow-hidden">
            <div className="rounded-xl bg-widget-page p-2.5 ring-1 ring-inset ring-widget-ring">
              <div className="flex items-center justify-between gap-2">
                <span className="truncate text-[13px] font-semibold text-heading">
                  {sniffs.length > 1 ? `${sniffs.length} files (${primary.file.name} +${sniffs.length - 1})` : primary.file.name}
                </span>
                <span className="shrink-0 font-mono text-[11px] text-tertiary tabular">
                  {formatBytes(sniffs.reduce((s, x) => s + x.file.size, 0))}
                </span>
              </div>
              <div className="mt-1 flex flex-wrap gap-1.5 text-[11px]">
                <span className="rounded-md bg-ios-blue/15 px-1.5 py-0.5 font-medium text-ios-blue">
                  {primary.format}
                </span>
                {primary.meta.width ? (
                  <span className="rounded-md bg-fill-tertiary px-1.5 py-0.5 font-mono text-secondary">
                    {primary.meta.width}×{primary.meta.height}
                  </span>
                ) : null}
                {primary.meta.hasExif ? (
                  <span className="rounded-md bg-ios-orange/15 px-1.5 py-0.5 font-medium text-ios-orange">
                    EXIF present
                  </span>
                ) : null}
                {primary.meta.columnCount ? (
                  <span className="rounded-md bg-ios-green/15 px-1.5 py-0.5 font-medium text-ios-green">
                    {primary.meta.columnCount} cols
                  </span>
                ) : null}
              </div>
              {primary.kind === "image" ? (
                <div className="mt-2 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={quickStripExif}
                    className="cursor-pointer rounded-md bg-ios-teal/15 px-2 py-0.5 text-[11px] font-medium text-ios-teal hover:bg-ios-teal/25"
                  >
                    1-Click Strip EXIF & Save
                  </button>
                  {quickMsg ? (
                    <span className="inline-flex items-center gap-1 text-[11px] text-ios-green">
                      <CheckmarkCircle16Regular /> {quickMsg}
                    </span>
                  ) : null}
                </div>
              ) : null}
            </div>

            <div className="flex flex-wrap gap-1.5 overflow-y-auto">
              {matches.slice(0, 5).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => onLaunchTool(t, { files: sniffs.map((s) => s.file) })}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-widget-page px-2.5 py-1 text-[11.5px] font-medium text-heading ring-1 ring-widget-ring transition-colors hover:ring-ios-blue"
                >
                  {t.title}
                  <ArrowRight16Regular className="size-3 text-tertiary" />
                </button>
              ))}
              {matches.length === 0 ? (
                <button
                  type="button"
                  onClick={() => {
                    const insp = getTool("file-inspector");
                    if (insp) onLaunchTool(insp, { files: sniffs.map((s) => s.file) });
                  }}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-widget-page px-2.5 py-1 text-[11.5px] font-medium text-heading ring-1 ring-widget-ring"
                >
                  Inspect Hex & SHA-256 <ArrowRight16Regular className="size-3" />
                </button>
              ) : null}
            </div>
          </div>
        )}

        {primary && <div className="flex items-center justify-between text-[11.5px] text-tertiary">
          <span>Zero uploads · In-memory handoff</span>
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="cursor-pointer font-medium text-ios-blue hover:underline"
          >
            Browse files
          </button>
        </div>}
      </div>
    </div>
  );
}
