export type NamedBytes = { name: string; bytes: Uint8Array };
export type PdfResult = { bytes?: Uint8Array; mime?: string; text?: string; summary?: string };
export const PDF_TOOLS: Record<string, (input: { files: NamedBytes[]; text?: string }, options: Record<string, unknown>) => Promise<PdfResult>>;
