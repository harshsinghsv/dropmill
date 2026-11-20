import type { ToolComponentProps } from "@/engines/types";
import { ToolEngineRenderer } from "../_engines/resolveEngine";
import { TOOL_MAP } from "./index";

export const meta = TOOL_MAP["text-analyzer"];

export default function PanokitTextAnalyzerTool(props: Omit<ToolComponentProps, "meta">) {
  return <ToolEngineRenderer {...props} meta={meta} />;
}
