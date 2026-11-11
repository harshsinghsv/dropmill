import { Component, Suspense, useMemo, useState, type ReactNode } from "react";
import { motion } from "motion/react";
import { Checkmark16Regular, Share16Regular, Star16Filled, Star16Regular } from "@fluentui/react-icons";
import { TOOLS, getCategory, getLazyToolComponent, getTool, type ToolEntry } from "@/catalog/tools";
import type { HandoffPayload } from "@/engines/types";
import { ArrowLeft, Search, Columns2, Maximize, Minimize, PanelLeft } from "lucide-react";
import { cn } from "@/registry/antuikit/lib/utils";

class ToolErrorBoundary extends Component<{ toolId: string; children: ReactNode }, { error: Error | null }> {
  state: { error: Error | null } = { error: null };

  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  componentDidUpdate(prevProps: { toolId: string }) {
    if (prevProps.toolId !== this.props.toolId && this.state.error) {
      this.setState({ error: null });
    }
  }

  render() {
    if (this.state.error) {
      return (
        <div className="rounded-2xl border border-black/10 dark:border-white/10 bg-widget-page p-5 text-[13px]">
          <div className="font-semibold text-heading">Could not load tool view</div>
          <p className="mt-1 text-[12px] text-secondary">{this.state.error.message}</p>
          <div className="mt-3 flex gap-2">
            <button
              type="button"
              onClick={() => this.setState({ error: null })}
              className="rounded-lg action-fill px-3 py-1.5 text-[12px] font-medium cursor-pointer"
            >
              Retry
            </button>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="rounded-lg bg-fill-tertiary px-3 py-1.5 text-[12px] font-medium text-heading cursor-pointer"
            >
              Reload App
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function ToolPane({
  tool,
  handoff,
  onSelectTool,
}: {
  tool: ToolEntry;
  handoff?: HandoffPayload;
  onSelectTool: (tool: ToolEntry, payload?: HandoffPayload) => void;
}) {
  const LazyTool = useMemo(() => getLazyToolComponent(tool.category, tool.id), [tool.category, tool.id]);

  const handlePipe = (nextToolId: string, payload: HandoffPayload) => {
    const next = getTool(nextToolId);
    if (next) onSelectTool(next, payload);
  };

  if (!LazyTool) {
    return (
      <div className="rounded-2xl border border-black/10 p-4 text-[13px] text-tertiary">
        Tool component unavailable for {tool.title}.
      </div>
    );
  }

  return (
    <ToolErrorBoundary toolId={tool.id}>
      <Suspense
        fallback={
          <div className="grid h-44 place-items-center rounded-2xl bg-widget-page text-[13px] text-tertiary">
            Loading {tool.title}…
          </div>
        }
      >
        <LazyTool key={tool.id} initialData={handoff} proMode={false} onPipe={handlePipe} />
      </Suspense>
    </ToolErrorBoundary>
  );
}

export function StudioDrawer({
  tool,
  splitTool,
  handoff,
  isFavorite,
  onToggleFavorite,
  onSelectTool,
  onPinSplit,
  onUnpinSplit,
  onClose,
  onSearch,
}: {
  tool: ToolEntry;
  splitTool?: ToolEntry | null;
  handoff?: HandoffPayload;
  isFavorite: boolean;
  onToggleFavorite: (toolId: string) => void;
  onSelectTool: (tool: ToolEntry, payload?: HandoffPayload) => void;
  onPinSplit: (tool: ToolEntry) => void;
  onUnpinSplit: () => void;
  onClose: () => void;
  onSearch: () => void;
}) {
  const [expanded, setExpanded] = useState(true);
  const [focus, setFocus] = useState(false);

  const [shareError, setShareError] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);
  const cat = getCategory(tool.category);
  const hasSplit = Boolean(splitTool && splitTool.id !== tool.id);

  const shareToolUrl = async () => {
    try {
      await navigator.clipboard.writeText(location.href);
      setShareError(false);
      setCopiedUrl(true);
      setTimeout(() => setCopiedUrl(false), 1600);
    } catch {
      setShareError(true);
    }
  };

  return (
    <motion.main
      aria-label={tool.title}
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.16 }}
      className={cn("studio", (expanded || hasSplit || focus) && "wide", focus && "focus-mode")}
    >
      <header className="studio-nav">
        <button onClick={onClose}>
          <ArrowLeft size={17} /> Back
        </button>
        <span data-tone={tool.accent}>{focus ? tool.title : cat?.name}</span>
        <div className="flex shrink-0 items-center gap-1">
          <button onClick={onSearch} aria-label="Find another tool" title="Search tools">
            <Search size={17} />
          </button>
          <label className="filter hidden md:flex">
            <Columns2 size={16} />
            {hasSplit ? "Change split" : "Split view"}
            <select
              aria-label="Choose second tool"
              value={hasSplit ? splitTool?.id : ""}
              onChange={(e) => {
                const next = getTool(e.target.value);
                if (next) onPinSplit(next);
                else onUnpinSplit();
              }}
            >
              <option value="">Single view</option>
              {TOOLS.filter((t) => t.id !== tool.id).map((t) => (
                <option key={t.id} value={t.id}>
                  {t.title}
                </option>
              ))}
            </select>
          </label>
          <button
            type="button"
            title="Copy tool link"
            aria-label="Copy tool link"
            onClick={shareToolUrl}
            className="grid size-7 cursor-pointer place-items-center rounded-md text-tertiary hover:bg-fill-tertiary hover:text-heading"
          >
            {copiedUrl ? <Checkmark16Regular className="text-ios-green" /> : <Share16Regular />}
          </button>
          <button
            type="button"
            aria-label={isFavorite ? "Unfavorite tool" : "Favorite tool"}
            onClick={() => onToggleFavorite(tool.id)}
            className="grid size-7 cursor-pointer place-items-center rounded-md text-tertiary hover:bg-fill-tertiary hover:text-heading"
          >
            {isFavorite ? <Star16Filled className="text-ios-yellow" /> : <Star16Regular />}
          </button>
          {!hasSplit && !focus && (
            <button
              type="button"
              aria-label={expanded ? "Show sidebar" : "Use full width"}
              title={expanded ? "Show sidebar" : "Use full width"}
              onClick={() => setExpanded((e) => !e)}
              className="hidden size-7 cursor-pointer place-items-center rounded-md text-tertiary hover:bg-fill-tertiary hover:text-heading md:grid"
            >
              <PanelLeft />
            </button>
          )}
          <button
            aria-label={focus ? "Exit focus mode" : "Focus mode"}
            title={focus ? "Exit focus mode" : "Focus mode"}
            aria-pressed={focus}
            onClick={() => setFocus((v) => !v)}
          >
            {focus ? <Minimize /> : <Maximize />}
          </button>
        </div>
      </header>
      <div className="studio-inner">
        {shareError && <p role="alert">Clipboard unavailable. Copy the link from your address bar.</p>}
        <h1>{tool.title}</h1>
        <p>{tool.description}</p>
        <div className={cn("studio-panes grid gap-5", hasSplit ? "grid-cols-1 lg:grid-cols-2" : "grid-cols-1")}>
          <div className="studio-pane @container min-w-0">
            <ToolPane tool={tool} handoff={handoff} onSelectTool={onSelectTool} />
          </div>
          {hasSplit && splitTool && (
            <div className="studio-pane @container min-w-0 border-t lg:border-t-0 xl:border-l border-split pt-4 xl:pt-0 xl:pl-5">
              <div className="mb-3 flex items-center justify-between">
                <div className="text-[13px] font-semibold text-heading">{splitTool.title}</div>
                <button
                  type="button"
                  onClick={onUnpinSplit}
                  className="text-[11px] text-tertiary hover:text-heading cursor-pointer"
                >
                  Unpin
                </button>
              </div>
              <ToolPane tool={splitTool} onSelectTool={onSelectTool} />
            </div>
          )}
        </div>
      </div>
    </motion.main>
  );
}
