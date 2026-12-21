import {
  Briefcase16Regular,
  Dismiss16Regular,
  Grid20Regular,
  History16Regular,
  Megaphone16Regular,
  Search16Regular,
  Star16Regular,
  WeatherMoon16Regular,
  WeatherSunny16Regular,
} from "@fluentui/react-icons";
import {
  ArrowUpRight,
  Workflow,
  Cable,
  HardDrive,
  ChevronRight,
  Menu,
  ShieldCheck,
  ScanText,
  FileStack,
  ImageDown,
  Braces,
  Palette,
  PanelsTopLeft,
  Network,
  FileUser,
  ChevronDown,
  ArrowRight,
} from "lucide-react";
import { DropmillLogo } from "./components/DropmillLogo";
import { AnimatePresence, motion } from "motion/react";
import { lazy, Suspense, useEffect, useMemo, useState } from "react";
import {
  CATEGORIES,
  getCategory,
  getTool,
  preloadToolModule,
  TOOLS,
  toolsInCategory,
  type CategoryMeta,
  type ToolEntry,
} from "@/catalog/tools";
import { cn } from "@/registry/antuikit/lib/utils";
import { useAntuikitTheme } from "@/registry/antuikit/providers/antuikit-provider";
import {
  loadFavorites,
  loadRecentFiles,
  loadRecents,
  recordRecentFile,
  recordToolUse,
  registerOfflineSw,
  toggleFavoriteStore,
  type RecentFileRecord,
  type RecentToolRecord,
} from "@/lib/storage";
import { formatBytes } from "@/lib/sniffer";
import { SmartDropBento } from "./components/SmartDropBento";
import { categoryIcon, ToolCardWidget } from "./components/ToolCardWidget";
import type { HandoffPayload } from "@/engines/types";

const loadStudioDrawer = () => import("./components/StudioDrawer").then((m) => ({ default: m.StudioDrawer }));
const loadCommandPalette = () => import("./components/CommandPalette").then((m) => ({ default: m.CommandPalette }));
const StudioDrawer = lazy(loadStudioDrawer);
const CommandPalette = lazy(loadCommandPalette);
const PipelinesView = lazy(() => import("./components/PipelinesView").then((m) => ({ default: m.PipelinesView })));
const ConnectAiView = lazy(() => import("./components/ConnectAiView").then((m) => ({ default: m.ConnectAiView })));
const OfflineView = lazy(() => import("./components/OfflineView").then((m) => ({ default: m.OfflineView })));

type Page = "toolbox" | "pipelines" | "ai" | "offline";

const RISE = { initial: { opacity: 0, y: 8, scale: 0.98 }, animate: { opacity: 1, y: 0, scale: 1 } };
const EASE = [0.16, 1, 0.3, 1] as const;

function iconForCat(slug: string) {
  if (slug === "business") return Briefcase16Regular;
  if (slug === "social") return Megaphone16Regular;
  return categoryIcon(slug);
}

export function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const closeStudio = () => {
    setActiveTool(null);
    setSplitTool(null);
    setHandoff(undefined);
    if (location.hash.startsWith("#tool=")) history.replaceState(null, "", location.pathname + location.search);
  };
  const [page, setPage] = useState<Page>("toolbox");
  const [shelf, setShelf] = useState<string>("all");
  const [activeTool, setActiveTool] = useState<ToolEntry | null>(null);
  const [splitTool, setSplitTool] = useState<ToolEntry | null>(null);
  const [openTabs, setOpenTabs] = useState<ToolEntry[]>([]);
  const [handoff, setHandoff] = useState<HandoffPayload | undefined>(undefined);
  const [paletteOpen, setPaletteOpen] = useState(false);

  const [favorites, setFavorites] = useState<string[]>([]);
  const [recents, setRecents] = useState<RecentToolRecord[]>([]);
  const [recentFiles, setRecentFiles] = useState<RecentFileRecord[]>([]);

  useEffect(() => {
    registerOfflineSw();
    loadFavorites().then(setFavorites);
    loadRecents().then(setRecents);
    loadRecentFiles().then(setRecentFiles);

    const warm = () => {
      void loadStudioDrawer();
      void loadCommandPalette();
      void import("./tools/_engines/resolveEngine");
    };
    const idleId =
      typeof window.requestIdleCallback === "function"
        ? window.requestIdleCallback(warm, { timeout: 1200 })
        : globalThis.setTimeout(warm, 350);

    const openFromHash = () => {
      const h = window.location.hash;

      setHandoff(undefined);
      setSplitTool(null);
      const t = getTool(new URLSearchParams(h.slice(1)).get("tool") ?? "");
      if (!t) setActiveTool(null);
      if (t) {
        setActiveTool(t);
        setOpenTabs((prev) => (prev.some((x) => x.id === t.id) ? prev : [...prev.slice(-5), t]));
      }
    };
    openFromHash();
    window.addEventListener("hashchange", openFromHash);
    return () => {
      window.removeEventListener("hashchange", openFromHash);
      if (typeof window.cancelIdleCallback === "function" && typeof idleId === "number") {
        window.cancelIdleCallback(idleId);
      } else {
        globalThis.clearTimeout(idleId as number);
      }
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((v) => !v);
      } else if (e.key === "Escape" && !paletteOpen) {
        if (menuOpen) setMenuOpen(false);
        else if (activeTool) closeStudio();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [paletteOpen, activeTool, menuOpen]);

  const openTool = async (tool: ToolEntry, payload?: HandoffPayload) => {
    if (!activeTool) history.pushState(null, "", "#tool=" + encodeURIComponent(tool.id));
    else history.replaceState(null, "", "#tool=" + encodeURIComponent(tool.id));
    setMenuOpen(false);
    setActiveTool(tool);
    setHandoff(payload);
    setOpenTabs((prev) => (prev.some((t) => t.id === tool.id) ? prev : [...prev.slice(-5), tool]));
    setRecents(await recordToolUse(tool.id));
    if (payload?.files?.[0]) {
      const f = payload.files[0];
      setRecentFiles(await recordRecentFile(f, tool.category, f.type || "file", tool.id));
    }
  };

  const toggleFav = async (toolId: string) => {
    const currently = favorites.includes(toolId);
    const next = await toggleFavoriteStore(toolId, currently);
    setFavorites((prev) => (next ? [...prev, toolId] : prev.filter((id) => id !== toolId)));
  };

  const shownCategories = useMemo(() => {
    if (shelf === "favorites" || shelf === "recent") return [];
    return CATEGORIES.filter((c) => shelf === "all" || c.slug === shelf);
  }, [shelf]);

  const specialTools = useMemo(() => {
    if (shelf === "favorites") return favorites.map((id) => getTool(id)).filter((t): t is ToolEntry => Boolean(t));
    if (shelf === "recent") return recents.map((r) => getTool(r.toolId)).filter((t): t is ToolEntry => Boolean(t));
    return [];
  }, [shelf, favorites, recents]);

  const navigate = (next: Page, slug = "all") => {
    closeStudio();
    setPage(next);
    setShelf(slug);
    setMenuOpen(false);
    scrollTo({ top: 0 });
  };

  return (
    <div className="workspace">
      <div className={cn("rail", menuOpen && "open")}>
        <button className="brand" onClick={() => navigate("toolbox")}>
          <DropmillLogo size={36} />
          Dropmill
        </button>
        <Sidebar
          value={activeTool?.category ?? (page === "toolbox" ? shelf : page)}
          favCount={favorites.length}
          recentCount={recents.length}
          onSelectShelf={(slug) => navigate("toolbox", slug)}
          onSelectPage={navigate}
        />
      </div>
      {menuOpen && <button className="scrim" aria-label="Close navigation" onClick={() => setMenuOpen(false)} />}
      <div hidden={!!activeTool}>
        <TopBar onMenu={() => setMenuOpen(true)} onOpenSearch={() => setPaletteOpen(true)} />

        <div className="content">
          {page === "toolbox" && openTabs.length > 0 ? (
            <div className="mt-2 flex items-center gap-1.5 overflow-x-auto pb-1">
              <span className="shrink-0 text-[11px] font-medium uppercase tracking-wider text-quaternary">
                Session Tabs:
              </span>
              {openTabs.map((t) => (
                <div
                  key={t.id}
                  className={cn(
                    "inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-1 text-[12px] ring-1 transition-colors",
                    activeTool?.id === t.id
                      ? "bg-widget-surface font-medium text-heading ring-ios-blue"
                      : "bg-widget-surface/60 text-secondary ring-widget-ring hover:text-heading",
                  )}
                >
                  <button type="button" onClick={() => openTool(t)} className="cursor-pointer">
                    {t.title}
                  </button>
                  <button
                    type="button"
                    aria-label={`Close ${t.title} tab`}
                    onClick={() => {
                      setOpenTabs((prev) => prev.filter((x) => x.id !== t.id));
                      if (activeTool?.id === t.id) setActiveTool(null);
                    }}
                    className="cursor-pointer text-tertiary hover:text-heading"
                  >
                    <Dismiss16Regular className="size-3" />
                  </button>
                </div>
              ))}
            </div>
          ) : null}

          <motion.div
            key={page}
            initial={RISE.initial}
            animate={RISE.animate}
            transition={{ duration: 0.35, ease: EASE }}
          >
            <main className="min-w-0">
              {page === "pipelines" ? (
                <section className="workbench">
                  <h1>Pipelines</h1>
                  <p>Choose a recipe to process images or PDFs in one pass.</p>
                  <div className="mt-6">
                    <Suspense fallback={<div className="py-12 text-center text-[13px] text-tertiary">Loading pipelines…</div>}>
                      <PipelinesView />
                    </Suspense>
                  </div>
                </section>
              ) : page === "ai" ? (
                <section className="workbench">
                  <h1>Connect AI</h1>
                  <p>Set up a local MCP server for your AI client, then explore example requests.</p>
                  <div className="mt-6">
                    <Suspense fallback={<div className="py-12 text-center text-[13px] text-tertiary">Loading Connect AI…</div>}>
                      <ConnectAiView
                        onOpenTool={(id) => {
                          const t = getTool(id);
                          if (t) openTool(t);
                        }}
                      />
                    </Suspense>
                  </div>
                </section>
              ) : page === "offline" ? (
                <section className="workbench">
                  <h1>Offline & privacy</h1>
                  <p>Manage data saved by Dropmill and check what’s available without a connection.</p>
                  <div className="mt-6">
                    <Suspense fallback={<div className="py-12 text-center text-[13px] text-tertiary">Loading offline settings…</div>}>
                      <OfflineView
                        onCleared={() => {
                          setFavorites([]);
                          setOpenTabs([]);
                          setRecents([]);
                          setRecentFiles([]);
                        }}
                      />
                    </Suspense>
                  </div>
                </section>
              ) : (
                <motion.div
                  key={shelf}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35, ease: EASE }}
                >
                  {shelf === "all" ? (
                    <HeroBento
                      recentFiles={recentFiles}
                      onOpenTool={(t, payload) => openTool(t, payload)}
                      onOpenPipelines={() => navigate("pipelines")}
                    />
                  ) : null}

                  {shelf === "favorites" || shelf === "recent" ? (
                    <section className="shelf-grid mt-10">
                      <h2 className="m-0 mb-5 flex items-baseline gap-2.5 text-[14.5px] font-medium text-heading">
                        {shelf === "favorites" ? "Starred tools" : "Recently used"}
                        <span className="font-mono text-[12px] font-normal text-quaternary">{specialTools.length}</span>
                      </h2>
                      {specialTools.length === 0 ? (
                        <div className="rounded-2xl bg-widget-surface p-8 text-center text-[13.5px] text-tertiary ring-1 ring-inset ring-widget-ring">
                          {shelf === "favorites"
                            ? "Star any tool in its workspace to pin it here."
                            : "Tools you open appear here automatically."}
                        </div>
                      ) : (
                        <div className="gallery">
                          {specialTools.map((t) => (
                            <ToolCardWidget key={t.id} tool={t} onOpen={(t) => openTool(t)} />
                          ))}
                        </div>
                      )}
                    </section>
                  ) : null}

                  {shownCategories.map((c) => (
                    <CategoryShelf
                      key={c.slug}
                      category={c}
                      defaultExpanded={shelf !== "all"}
                      onOpenTool={(t) => openTool(t)}
                    />
                  ))}

                  <footer className="mt-20 text-[13px] text-quaternary">
                    Dropmill · {TOOLS.length} local tools across {CATEGORIES.length} categories
                  </footer>
                </motion.div>
              )}
            </main>
          </motion.div>
        </div>
      </div>
      <AnimatePresence>
        {activeTool ? (
          <Suspense fallback={null}>
            <StudioDrawer
              key={activeTool.id}
              tool={activeTool}
              splitTool={splitTool}
              handoff={handoff}
              isFavorite={favorites.includes(activeTool.id)}
              onToggleFavorite={toggleFav}
              onSelectTool={(t, p) => openTool(t, p)}
              onPinSplit={(t) => setSplitTool(t)}
              onUnpinSplit={() => setSplitTool(null)}
              onClose={closeStudio}
              onSearch={() => setPaletteOpen(true)}
            />
          </Suspense>
        ) : null}
      </AnimatePresence>

      <AnimatePresence>
        {paletteOpen ? (
          <Suspense fallback={null}>
            <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} onSelectTool={(t) => openTool(t)} />
          </Suspense>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

function TopBar({ onMenu, onOpenSearch }: { onMenu: () => void; onOpenSearch: () => void }) {
  const { isDark, setMode } = useAntuikitTheme();

  const updateTheme = (dark: boolean) => {
    const next = dark ? "dark" : "light";
    setMode(next);
    try {
      localStorage.setItem("dropmill-theme", next);
    } catch {}
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", dark ? "#101010" : "#f2f2f7");
  };

  return (
    <header className="toolbar">
      <button className="menu-trigger" aria-label="Open navigation" onClick={onMenu}>
        <Menu size={21} />
      </button>
      <button className="search-trigger" onClick={onOpenSearch} aria-label="Search tools">
        <Search16Regular className="size-5" />
        <span>Search {TOOLS.length} tools…</span>
        <kbd>{/Mac/.test(navigator.platform) ? "⌘ K" : "Ctrl K"}</kbd>
      </button>
      <nav className="flex items-center gap-5">
        <span className="privacy">
          <ShieldCheck size={17} />
          Local tools
        </span>
        <div className="flex rounded-lg bg-fill-tertiary p-0.5" role="radiogroup" aria-label="Theme">
          {[
            { dark: false, Icon: WeatherSunny16Regular, label: "Light" },
            { dark: true, Icon: WeatherMoon16Regular, label: "Dark" },
          ].map(({ dark, Icon, label }) => (
            <button
              key={label}
              type="button"
              role="radio"
              aria-checked={isDark === dark}
              aria-label={label}
              onClick={() => updateTheme(dark)}
              className={cn(
                "relative grid h-7 w-8 cursor-pointer place-items-center rounded-md text-tertiary",
                isDark === dark && "text-heading",
              )}
            >
              {isDark === dark ? (
                <motion.span
                  layoutId="theme-pill"
                  className="absolute inset-0 rounded-md bg-widget-surface shadow-[0_1px_2px_rgb(0_0_0/0.12)]"
                  transition={{ type: "spring", stiffness: 500, damping: 36 }}
                />
              ) : null}
              <Icon className="relative" />
            </button>
          ))}
        </div>
      </nav>
    </header>
  );
}

function Sidebar({
  value,
  favCount,
  recentCount,
  onSelectShelf,
  onSelectPage,
}: {
  value: string;
  favCount: number;
  recentCount: number;
  onSelectShelf: (slug: string) => void;
  onSelectPage: (p: Page) => void;
}) {
  const groups = useMemo(() => {
    const out: { name: string; items: CategoryMeta[] }[] = [];
    for (const c of CATEGORIES) {
      const g = out.find((x) => x.name === c.group);
      if (g) g.items.push(c);
      else out.push({ name: c.group, items: [c] });
    }
    return out;
  }, []);

  const Item = ({
    id,
    label,
    count,
    Icon,
    onClick,
  }: {
    id: string;
    label: string;
    count?: number;
    Icon: React.ComponentType<{ className?: string }>;
    onClick: () => void;
  }) => {
    const on = value === id;
    return (
      <button
        data-tone={getCategory(id)?.accent ?? (id === "favorites" ? "yellow" : id === "recent" ? "teal" : "blue")}
        aria-current={on ? "page" : undefined}
        type="button"
        onClick={onClick}
        className={cn(
          "relative flex h-[34px] w-full cursor-pointer items-center gap-2.5 rounded-lg px-2.5 text-left text-[13.5px] transition-colors duration-mid",
          on ? "font-medium text-heading" : "text-secondary hover:bg-fill-quaternary",
        )}
      >
        {on ? (
          <motion.span
            layoutId="side-pill"
            className="absolute inset-0 rounded-lg bg-fill-tertiary"
            transition={{ type: "spring", stiffness: 500, damping: 40 }}
          />
        ) : null}
        <Icon className={cn("relative size-[18px] shrink-0", on ? "text-heading" : "text-quaternary")} />
        <span className="relative flex-1 truncate">{label}</span>
        {count !== undefined ? (
          <em className="relative font-mono text-[12px] not-italic text-quaternary">{count}</em>
        ) : null}
      </button>
    );
  };

  return (
    <aside>
      <Item id="all" label="All tools" count={TOOLS.length} Icon={Grid20Regular} onClick={() => onSelectShelf("all")} />
      <Item
        id="favorites"
        label="Favorites"
        count={favCount}
        Icon={Star16Regular}
        onClick={() => onSelectShelf("favorites")}
      />
      <Item
        id="recent"
        label="Recent"
        count={recentCount}
        Icon={History16Regular}
        onClick={() => onSelectShelf("recent")}
      />

      <nav aria-label="Workbench" className="work-nav">
        <h2>Workbench</h2>
        {(
          [
            ["pipelines", "Pipelines", Workflow],
            ["ai", "Connect AI", Cable],
            ["offline", "Offline & privacy", HardDrive],
          ] as const
        ).map(([id, name, Icon]) => (
          <button key={id} aria-current={value === id ? "page" : undefined} onClick={() => onSelectPage(id)}>
            <Icon size={17} />
            {name}
            <ChevronRight size={14} />
          </button>
        ))}
      </nav>

      {groups.map((g) => (
        <div key={g.name} className="mt-5">
          <div className="mb-1 px-2.5 text-[11px] font-medium uppercase tracking-wider text-quaternary">
            {g.name === "Utility, Business & Privacy" ? "Utilities & business" : g.name}
          </div>
          {g.items.map((c) => (
            <Item
              key={c.slug}
              id={c.slug}
              label={c.name}
              count={toolsInCategory(c.slug).length}
              Icon={iconForCat(c.slug)}
              onClick={() => onSelectShelf(c.slug)}
            />
          ))}
        </div>
      ))}
    </aside>
  );
}

function HeroBento({
  recentFiles,
  onOpenTool,
  onOpenPipelines,
}: {
  recentFiles: RecentFileRecord[];
  onOpenTool: (tool: ToolEntry, payload?: HandoffPayload) => void;
  onOpenPipelines: () => void;
}) {
  const [filter, setFilter] = useState("Featured");
  const featured = useMemo(() => {
    return TOOLS.filter((t) => CATEGORIES.find((c) => c.slug === t.category)?.group === filter).slice(0, 8);
  }, [filter]);

  return (
    <section>
      <div className="page-title">
        <h1>Toolbox</h1>
        <button onClick={onOpenPipelines}>
          <Workflow size={16} />
          Open pipelines
        </button>
      </div>
      <SmartDropBento onLaunchTool={onOpenTool} />
      <div className="section-heading">
        <h2>Quick launch</h2>
        <label className="filter">
          {filter}
          <ChevronDown size={14} />
          <select value={filter} aria-label="Quick launch group" onChange={(e) => setFilter(e.target.value)}>
            {["Featured", ...new Set(CATEGORIES.map((c) => c.group))].map((group) => (
              <option key={group}>{group}</option>
            ))}
          </select>
        </label>
      </div>
      <div className="launch-grid">
        {filter === "Featured"
          ? QUICK_ACTIONS.map(({ id, label, Icon, color }) => {
              const tool = getTool(id);
              return (
                tool && (
                  <button
                    key={id}
                    onMouseEnter={() => preloadToolModule(tool.category, tool.id, tool.impl)}
                    onFocus={() => preloadToolModule(tool.category, tool.id, tool.impl)}
                    onClick={() => onOpenTool(tool)}
                  >
                    <span style={{ color }}>
                      <Icon size={20} />
                    </span>
                    {label}
                    <ArrowUpRight size={15} />
                  </button>
                )
              );
            })
          : featured.map((tool) => {
              const Icon = categoryIcon(tool.category);
              return (
                <button
                  key={tool.id}
                  data-tone={tool.accent}
                  onMouseEnter={() => preloadToolModule(tool.category, tool.id, tool.impl)}
                  onFocus={() => preloadToolModule(tool.category, tool.id, tool.impl)}
                  onClick={() => onOpenTool(tool)}
                >
                  <span>
                    <Icon />
                  </span>
                  {tool.title}
                  <ArrowUpRight size={15} />
                </button>
              );
            })}
      </div>

      {recentFiles.length > 0 ? (
        <div className="mt-5 flex items-center gap-2 overflow-x-auto pb-1">
          <span className="shrink-0 text-[11.5px] font-medium text-tertiary">Recent files:</span>
          {recentFiles.slice(0, 6).map((rf) => {
            const t = getTool(rf.toolId);
            return (
              <button
                key={rf.id}
                type="button"
                onClick={() => t && onOpenTool(t)}
                className="inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-xl bg-widget-surface px-2.5 py-1.5 text-[12px] ring-1 ring-widget-ring hover:ring-ios-blue"
              >
                {rf.thumbDataUrl ? <img src={rf.thumbDataUrl} alt="" className="size-5 rounded object-cover" /> : null}
                <span className="max-w-[140px] truncate font-medium text-heading">{rf.name}</span>
                <span className="font-mono text-[10.5px] text-tertiary">{formatBytes(rf.size)}</span>
              </button>
            );
          })}
        </div>
      ) : null}
    </section>
  );
}

const QUICK_ACTIONS = [
  { id: "image-compress", label: "Compress image", Icon: ImageDown, color: "#326ae8" },
  { id: "pdf-merge", label: "Merge PDFs", Icon: FileStack, color: "#e14b43" },
  { id: "offline-ocr", label: "Extract text", Icon: ScanText, color: "#8a52dd" },
  { id: "json-to-schema", label: "JSON to Zod", Icon: Braces, color: "#088c73" },
  { id: "screenshot-studio", label: "Frame screenshot", Icon: PanelsTopLeft, color: "#c87316" },
  { id: "mermaid-studio", label: "Mermaid diagram", Icon: Network, color: "#c74286" },
  { id: "resume-builder", label: "Resume builder", Icon: FileUser, color: "#0786ae" },
  { id: "tailwind-palette-generator", label: "Color scale", Icon: Palette, color: "#6657e0" },
];

function CategoryShelf({
  category,
  defaultExpanded = false,
  onOpenTool,
}: {
  category: CategoryMeta;
  defaultExpanded?: boolean;
  onOpenTool: (tool: ToolEntry) => void;
}) {
  const [showAll, setShowAll] = useState(defaultExpanded);
  const tools = useMemo(() => toolsInCategory(category.slug), [category.slug]);
  if (!tools.length) return null;

  const visibleTools = showAll || defaultExpanded ? tools : tools.slice(0, 8);

  return (
    <section className="shelf-grid" data-tone={category.accent}>
      <div className="section-heading">
        <h2>
          {category.name}
          <small>{tools.length}</small>
        </h2>
        {!defaultExpanded && tools.length > 8 && (
          <button onClick={() => setShowAll((v) => !v)}>
            {showAll ? "Show less" : "View all"} <ArrowRight size={15} />
          </button>
        )}
      </div>

      <div className="gallery">
        {visibleTools.map((t) => (
          <ToolCardWidget key={t.id} tool={t} onOpen={onOpenTool} />
        ))}
      </div>
    </section>
  );
}
