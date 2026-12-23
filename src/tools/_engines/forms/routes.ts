/** Which form group handles each tool family. tests/web.test.mjs checks that every tool listed here has a form. */
export type Group = "text" | "images" | "design" | "pdf" | "sound";
const FAMILIES: Record<Group, string[]> = {
  design: ["color-tools", "css-generator", "css-shadow", "document-generator", "gradient-generator", "pattern-generator", "qr-generator"],
  text: ["cron-helper", "base64", "case-converter", "code-format", "csv-convert", "date-difference", "date-tools", "diff-checker", "dpi-calculator", "encoding-converter", "encryptor", "fancy-text", "git-tools", "hash-generator", "html-entities", "http-client", "http-status", "json-csv", "json-studio", "json-to-schema", "json-transform", "jwt-decoder", "jwt-generator", "key-generator", "mime-lookup", "mock-data", "network-tools", "number-tools", "password-generator", "random-generator", "ratio-calculator", "reference", "regex-tester", "regex-tools", "slug-generator", "social-text", "sql-formatter", "sql-tools", "statistics-calculator", "text-cleaner", "text-redactor", "text-repeats", "timestamp-converter", "timezone-converter", "totp-generator", "url-encoder", "url-tools", "uuid-generator", "xml-formatter", "yaml-formatter"],
  images: ["background-remover", "batch-images", "code-to-image", "color-blindness-simulator", "contact-sheet", "favicon-generator", "font-inspector", "gif-maker", "image-caption", "image-combine", "image-compare", "image-compress", "image-convert", "image-effects", "image-metadata", "image-resize", "image-transform", "image-watermark", "photo-editor", "placeholder-image", "screenshot-studio", "social-image", "sprite-sheet", "svg-tools"],
  sound: ["tone-generator"],
  pdf: ["excel-to-pdf", "images-to-pdf", "office-to-pdf", "pdf-compare", "pdf-images", "pdf-inspector", "pdf-layout", "pdf-merge", "pdf-page-numbers", "pdf-password", "pdf-split", "pdf-stamp", "pdf-structure", "pdf-studio", "pdf-text-stats", "pdf-to-text", "pdf-watermark", "text-to-pdf"],
};
/** Tools in those families that have a screen of their own. */
const OWN_SCREEN = new Set(["svg-tools", "regex-tester", "http-client", "photo-editor", "screenshot-studio", "macos-window-frame", "pdf-annotate", "resolution-calculator"]);
const GROUPS = new Map(Object.entries(FAMILIES).flatMap(([group, impls]) => impls.map((impl) => [impl, group as Group] as const)));
export const formGroup = (meta: { id: string; impl: string }) => (OWN_SCREEN.has(meta.id) ? undefined : GROUPS.get(meta.impl));
