export type Options = Record<string, unknown>;
export type TextResult = { text: string; summary?: string };
export const TEXT_TOOLS: Record<string, (text: string, options: Options) => TextResult>;
export function querySql(rows: Record<string, unknown>[], query: string): Record<string, unknown>[];
export function wantsDecode(options: Options): boolean;
