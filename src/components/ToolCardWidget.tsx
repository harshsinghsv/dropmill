import {
  Braces16Regular,
  Briefcase16Regular,
  Calculator16Regular,
  Code16Regular,
  Color16Regular,
  DocumentPdf16Regular,
  Flow16Regular,
  FolderZip16Regular,
  Image16Regular,
  LockClosed16Regular,
  Megaphone16Regular,
  MusicNote216Regular,
  Share16Regular,
  Sparkle16Regular,
  Table16Regular,
  TextDescription16Regular,
} from "@fluentui/react-icons";
import { ArrowUpRight, Crop, RotateCw, ImageDown, Scaling, ImagePlay, Replace, Info, PanelsTopLeft, type LucideIcon } from "lucide-react";
import type { ToolEntry } from "@/catalog/tools";

const icons: Record<string, LucideIcon> = {
  "photo-editor": ImagePlay, "image-compress": ImageDown, "image-resize": Scaling,
  "image-crop": Crop, "image-rotate": RotateCw, "image-metadata": Info,
  "screenshot-studio": PanelsTopLeft, "image-convert": Replace,
};

export function categoryIcon(slug: string) {
  switch (slug) {
    case "images":
      return Image16Regular;
    case "media":
      return MusicNote216Regular;
    case "design":
      return Color16Regular;
    case "pdf":
      return DocumentPdf16Regular;
    case "data":
      return Table16Regular;
    case "text":
      return TextDescription16Regular;
    case "developer":
      return Code16Regular;
    case "security":
      return LockClosed16Regular;
    case "files":
      return FolderZip16Regular;
    case "utilities":
      return Calculator16Regular;
    case "business":
      return Briefcase16Regular;
    case "social":
      return Megaphone16Regular;
    case "ai-studio":
      return Sparkle16Regular;
    case "diagrams":
      return Flow16Regular;
    case "sharing":
      return Share16Regular;
    default:
      return Braces16Regular;
  }
}

export function ToolCardWidget({ tool, onOpen }: {
  tool: ToolEntry;
  onOpen: (tool: ToolEntry) => void;
}) {
  const Icon = icons[tool.id] ?? categoryIcon(tool.category);
  return (
    <button className="tool-card" data-tone={tool.accent} onClick={() => onOpen(tool)}>
      <Icon className="size-[21px]" />
      <ArrowUpRight size={16} />
      <strong>{tool.title}</strong>
      <span>{tool.description}</span>
    </button>
  );
}
