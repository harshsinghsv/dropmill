import type { ToolComponentProps } from "@/engines/types";
import { ToolEngineRenderer } from "../_engines/resolveEngine";
import { TOOL_MAP } from "./index";

export const meta = TOOL_MAP["image-pixelate"];

export default function PanokitImagePixelateTool(props: Omit<ToolComponentProps, "meta">) {
  return <ToolEngineRenderer {...props} meta={meta} />;
}
