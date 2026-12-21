import { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "motion/react";
import { Checkmark16Regular, Flash16Regular, Search16Regular } from "@fluentui/react-icons";
import { preloadToolModule, searchTools, type ToolEntry } from "@/catalog/tools";
import { evaluateInlineQuery } from "@/lib/inline-eval";

export function CommandPalette({
  open,
  onClose,
  onSelectTool,
}: {
  open: boolean;
  onClose: () => void;
  onSelectTool: (tool: ToolEntry) => void;
}) {
  const [query, setQuery] = useState("");
  const [index, setIndex] = useState(0);
  const [copiedInline, setCopiedInline] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setQuery("");
      setIndex(0);
      setCopiedInline(false);
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  }, [open]);

  const inline = useMemo(() => evaluateInlineQuery(query), [query]);
  const results = useMemo(() => searchTools(query).slice(0, 12), [query]);

  useEffect(() => {
    setIndex(0);
  }, [query]);

  if (!open) return null;

  const copyInline = () => {
    if (!inline) return;
    navigator.clipboard.writeText(inline.value);
    setCopiedInline(true);
    setTimeout(() => setCopiedInline(false), 1200);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/40 px-4 pt-[12vh] backdrop-blur-xs"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.97, y: -8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.97, y: -8 }}
        transition={{ type: "spring", stiffness: 420, damping: 32 }}
        className="w-full max-w-[620px] overflow-hidden rounded-2xl bg-widget-surface shadow-[0_0_0_1px_var(--widget-ring),0_28px_64px_-16px_rgb(0_0_0/0.45)]"
        onKeyDown={(e) => {
          if (e.key === "Escape") onClose();
          else if (e.key === "ArrowDown") {
            e.preventDefault();
            setIndex((i) => Math.min(results.length - 1, i + 1));
          } else if (e.key === "ArrowUp") {
            e.preventDefault();
            setIndex((i) => Math.max(0, i - 1));
          } else if (e.key === "Enter") {
            e.preventDefault();
            if (inline) copyInline();
            else if (results[index]) {
              onSelectTool(results[index]);
              onClose();
            }
          }
        }}
      >
        <div className="flex h-14 items-center gap-3 border-b border-split px-4">
          <Search16Regular className="size-4 text-tertiary" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search tools, or type = 24*365, uuid, pass, 100 km to mi, #0a84ff..."
            className="h-full flex-1 bg-transparent text-[14px] text-heading placeholder:text-quaternary focus:outline-none"
          />
          <kbd className="rounded-md bg-fill-tertiary px-1.5 py-0.5 font-mono text-[11px] text-tertiary">ESC</kbd>
        </div>

        <div className="max-h-[55vh] overflow-y-auto p-2">
          {inline ? (
            <button
              type="button"
              onClick={copyInline}
              className="mb-2 flex w-full cursor-pointer items-center justify-between rounded-xl bg-ios-blue/12 px-3.5 py-3 text-left ring-1 ring-ios-blue/30"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 text-[11.5px] font-medium text-ios-blue">
                  <Flash16Regular /> {inline.label}
                </div>
                <div className="mt-0.5 truncate font-mono text-[16px] font-semibold text-heading">{inline.value}</div>
              </div>
              <span className="shrink-0 text-[12px] font-medium text-ios-blue">
                {copiedInline ? (
                  <span className="inline-flex items-center gap-1 text-ios-green">
                    <Checkmark16Regular /> Copied
                  </span>
                ) : (
                  inline.hint
                )}
              </span>
            </button>
          ) : null}

          {results.map((t, i) => (
            <button
              key={t.id}
              type="button"
              onMouseMove={() => {
                setIndex(i);
                preloadToolModule(t.category, t.id, t.impl);
              }}
              onFocus={() => preloadToolModule(t.category, t.id, t.impl)}
              onClick={() => {
                onSelectTool(t);
                onClose();
              }}
              className={`flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-2.5 text-left transition-colors ${
                i === index && !inline ? "bg-fill-tertiary" : "hover:bg-fill-quaternary"
              }`}
            >
              <div className="min-w-0">
                <div className="truncate text-[13.5px] font-medium text-heading">{t.title}</div>
                <div className="truncate text-[12px] text-tertiary">{t.description}</div>
              </div>
              <span className="ml-3 shrink-0 rounded-md bg-widget-page px-2 py-0.5 text-[11px] capitalize text-secondary ring-1 ring-widget-ring">
                {t.category}
              </span>
            </button>
          ))}

          {!inline && results.length === 0 ? (
            <div className="py-8 text-center text-[13px] text-tertiary">
              Nothing matches “{query}”. Try `= 42*12`, `uuid`, `pass`, or `compress`.
            </div>
          ) : null}
        </div>
      </motion.div>
    </div>
  );
}
