import { lazy, type ComponentType } from "react";
import type { FileKind } from "@/lib/sniffer";
import type { ToolAccent, ToolComponentProps, ToolMetadata } from "@/engines/types";

import * as imagesCat from "../tools/images";
import * as pdfCat from "../tools/pdf";
import * as dataCat from "../tools/data";
import * as developerCat from "../tools/developer";
import * as textCat from "../tools/text";
import * as designCat from "../tools/design";
import * as filesCat from "../tools/files";
import * as utilitiesCat from "../tools/utilities";
import * as businessCat from "../tools/business";
import * as socialCat from "../tools/social";
import * as securityCat from "../tools/security";
import * as mediaCat from "../tools/media";
import * as aiStudioCat from "../tools/ai-studio";
import * as diagramsCat from "../tools/diagrams";
import * as sharingCat from "../tools/sharing";

export type { ToolAccent, ToolComponentProps, ToolMetadata };

export interface CategoryMeta {
  slug: string;
  id: string;
  name: string;
  label: string;
  title: string;
  description: string;
  summary: string;
  accent: ToolAccent;
  group: "Create & Edit" | "Developer & Data" | "Utility, Business & Privacy" | "Next-Gen Studio";
}

export interface ToolEntry extends ToolMetadata {
  title: string;
  subtitle: string;
  accent: ToolAccent;
  engine: string;
  bentoSize?: "small" | "medium";
}

const RAW_CATS = [
  { mod: imagesCat, group: "Create & Edit" as const },
  { mod: pdfCat, group: "Create & Edit" as const },
  { mod: designCat, group: "Create & Edit" as const },
  { mod: mediaCat, group: "Create & Edit" as const },
  { mod: developerCat, group: "Developer & Data" as const },
  { mod: dataCat, group: "Developer & Data" as const },
  { mod: textCat, group: "Developer & Data" as const },
  { mod: filesCat, group: "Utility, Business & Privacy" as const },
  { mod: utilitiesCat, group: "Utility, Business & Privacy" as const },
  { mod: businessCat, group: "Utility, Business & Privacy" as const },
  { mod: socialCat, group: "Utility, Business & Privacy" as const },
  { mod: securityCat, group: "Utility, Business & Privacy" as const },
  { mod: aiStudioCat, group: "Next-Gen Studio" as const },
  { mod: diagramsCat, group: "Next-Gen Studio" as const },
  { mod: sharingCat, group: "Next-Gen Studio" as const },
];

export const CATEGORIES: CategoryMeta[] = RAW_CATS.map(({ mod, group }) => ({
  slug: mod.CATEGORY_INFO.id,
  id: mod.CATEGORY_INFO.id,
  name: mod.CATEGORY_INFO.name,
  label: mod.CATEGORY_INFO.name,
  title: mod.CATEGORY_INFO.title,
  description: mod.CATEGORY_INFO.description,
  summary: mod.CATEGORY_INFO.description,
  accent: mod.CATEGORY_INFO.accent,
  group,
}));

const CAT_BY_SLUG = new Map(CATEGORIES.map((c) => [c.slug, c]));

export const TOOLS: ToolEntry[] = RAW_CATS.flatMap(({ mod }) =>
  mod.CATEGORY_TOOLS.map((t) => ({
    ...t,
    title: t.name,
    subtitle: t.alsoIn?.[0] ? `${mod.CATEGORY_INFO.name} · ${t.alsoIn[0]}` : mod.CATEGORY_INFO.name,
    accent: mod.CATEGORY_INFO.accent,
    engine: t.impl,
    bentoSize: (t.featured ? "medium" : "small") as "medium" | "small",
  }))
);

const TOOL_BY_ID = new Map(TOOLS.map((t) => [t.id, t]));

// Vite code-splits every individual tool component under src/tools/<category>/<tool-id>.tsx
const TOOL_MODULES = import.meta.glob<{ default: ComponentType<Omit<ToolComponentProps, "meta">> }>("../tools/*/*.tsx");
const LAZY_CACHE = new Map<string, ComponentType<Omit<ToolComponentProps, "meta">>>();

export function getLazyToolComponent(category: string, id: string): ComponentType<Omit<ToolComponentProps, "meta">> | null {
  const key = `../tools/${category}/${id}.tsx`;
  const existing = LAZY_CACHE.get(key);
  if (existing) return existing;
  const loader = TOOL_MODULES[key];
  if (!loader) return null;
  const LazyComp = lazy(loader);
  LAZY_CACHE.set(key, LazyComp);
  return LazyComp;
}

export function preloadToolModule(category: string, id: string, impl?: string) {
  const loader = TOOL_MODULES[`../tools/${category}/${id}.tsx`];
  if (loader) void loader();
  const engineId = impl ?? TOOL_BY_ID.get(id)?.impl;
  if (engineId) {
    void import("../tools/_engines/resolveEngine").then((m) => m.preloadEngine(engineId, id));
  }
}

export function getCategory(slug: string): CategoryMeta | undefined {
  return CAT_BY_SLUG.get(slug);
}

export function getTool(id: string): ToolEntry | undefined {
  return TOOL_BY_ID.get(id);
}

export function toolsInCategory(slug: string): ToolEntry[] {
  return TOOLS.filter((t) => t.category === slug || t.alsoIn?.includes(slug)).sort((a, b) => {
    if (a.category === slug && b.category !== slug) return -1;
    if (b.category === slug && a.category !== slug) return 1;
    return (b.priority ?? 0) - (a.priority ?? 0);
  });
}

export function toolsForKind(kind: FileKind, multiple = false): ToolEntry[] {
  return TOOLS.filter((t) => t.accepts?.includes(kind) || (multiple && t.multiple && t.accepts?.includes("any")))
    .sort((a, b) => ((multiple ? b.multiPriority : b.priority) ?? 0) - ((multiple ? a.multiPriority : a.priority) ?? 0))
    .slice(0, 12);
}

export function searchTools(query: string): ToolEntry[] {
  const q = query.trim().toLowerCase();
  const qWords = q.replace(/-/g, " ");
  const tokens = qWords.split(/\s+/).filter(Boolean);
  if (!q) return TOOLS.filter((t) => t.featured || t.isNew).slice(0, 24);
  const scored: { tool: ToolEntry; score: number }[] = [];
  for (const t of TOOLS) {
    const title = t.title.toLowerCase();
    const id = t.id.toLowerCase();
    const desc = t.description.toLowerCase();
    const hay = `${title} ${id} ${desc} ${t.category} ${t.keywords.join(" ")}`.toLowerCase();
    let score = 0;
    if (id === q || title === q || title === qWords) score += 100;
    else if (title.startsWith(q) || title.startsWith(qWords) || id.startsWith(q)) score += 60;
    else if (title.includes(q) || title.includes(qWords) || id.includes(q)) score += 40;
    if (tokens.length > 1 && tokens.every((tok) => hay.includes(tok))) {
      score += 35 + tokens.filter((tok) => title.includes(tok)).length * 15;
    } else if (t.keywords.some((k) => k.toLowerCase().includes(q) || k.toLowerCase().includes(qWords))) {
      score += 25;
    }
    if (desc.includes(q) || desc.includes(qWords)) score += 15;
    if (t.category.toLowerCase().includes(q)) score += 10;
    if (score > 0) scored.push({ tool: t, score: score + (t.featured ? 5 : 0) + (t.isNew ? 8 : 0) });
  }
  return scored
    .sort((a, b) => b.score - a.score)
    .slice(0, 36)
    .map((x) => x.tool);
}
