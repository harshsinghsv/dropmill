import type { ToolComponentProps } from "@/engines/types";
import { ToolEngineRenderer } from "../_engines/resolveEngine";
import { TOOL_MAP } from "./index";

export const meta = TOOL_MAP["er-diagram-gen"];

export default function PanokitErDiagramGenTool(props: Omit<ToolComponentProps, "meta">) {
  return <ToolEngineRenderer {...props} meta={meta} />;
}
