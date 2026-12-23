import type { NamedBytes, PdfResult } from "./pdf-engines.mjs";
type Load = () => Promise<{ createModule: (options: object) => Promise<unknown>; options: object }>;
export function securityTools(load: Load): Record<string, (input: { files: NamedBytes[]; text?: string }, options: Record<string, unknown>) => Promise<PdfResult>>;
