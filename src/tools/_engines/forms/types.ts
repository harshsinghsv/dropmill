/** One control on a tool's form. Its value reaches `run` as `options[key]`; empty values are left out. */
export interface Field {
  key: string;
  label: string;
  type?: "text" | "number" | "select" | "checkbox" | "textarea" | "color" | "date" | "datetime-local" | "password" | "range";
  value?: string | number | boolean | (() => string);
  choices?: (string | [value: string, label: string])[];
  min?: number;
  max?: number;
  step?: number;
  placeholder?: string;
}
export type Options = Record<string, unknown>;
export interface RunInput {
  text: string;
  files: File[];
  o: Options;
}
export interface Result {
  text?: string;
  /** Short facts shown as tiles. */
  rows?: [label: string, value: string | number][];
  summary?: string;
  files?: { name: string; blob: Blob }[];
  /** CSS declarations to preview on a sample box. */
  css?: string;
}
export interface Form {
  /** What the tool works on. "none" means the fields are the whole input. */
  input: "text" | "files" | "none" | "both";
  fields?: Field[];
  sample?: string;
  label?: string;
  accept?: string;
  multiple?: boolean;
  /** Wait for a button press instead of running on every change. */
  action?: string;
  /** Show a button that runs again, for tools with random results. */
  again?: string;
  /** Run every second, for clocks. */
  ticks?: boolean;
  run: (input: RunInput) => Result | Promise<Result>;
}
export const fail = (message: string): never => {
  throw new Error(message);
};
export const num = (o: Options, key: string, fallback: number) => {
  const n = o[key] === undefined ? fallback : Number(o[key]);
  return Number.isFinite(n) ? n : fail(`options.${key} must be a number.`);
};
export const str = (o: Options, key: string, fallback = "") => (o[key] === undefined ? fallback : String(o[key]));
