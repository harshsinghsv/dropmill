import type { ToolComponentProps } from "@/engines/types";
import { ToolEngineRenderer } from "../_engines/resolveEngine";
import { TOOL_MAP } from "./index";

export const meta = TOOL_MAP["mute-video"];

export default function PanokitMuteVideoTool(props: Omit<ToolComponentProps, "meta">) {
  return <ToolEngineRenderer {...props} meta={meta} />;
}
