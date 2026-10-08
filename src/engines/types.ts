import type { FileKind } from "@/lib/sniffer";

export interface HandoffPayload {
  files?: File[];
  text?: string;
}

export type ToolAccent =
  | "blue"
  | "green"
  | "red"
  | "orange"
  | "yellow"
  | "purple"
  | "pink"
  | "teal"
  | "indigo"
  | "mint";

export interface CategoryInfo {
  id: string;
  name: string;
  title: string;
  description: string;
  accent: ToolAccent;
}

export interface ToolMetadata {
  id: string;
  name: string;
  description: string;
  category: string;
  alsoIn?: string[];
  impl: string;
  preset?: Record<string, unknown> | null;
  accepts?: (FileKind | "any")[];
  multiple?: boolean;
  featured?: boolean;
  action?: boolean;
  priority?: number | null;
  multiPriority?: number | null;
  hint?: string | null;
  related?: string[];
  keywords: string[];
  isNew?: boolean;
}

export interface ToolComponentProps {
  meta: ToolMetadata;
  initialData?: HandoffPayload;
  proMode: boolean;
  onPipe: (nextToolId: string, payload: HandoffPayload) => void;
}
