import { lazy } from "react";
import type { ToolComponentProps } from "@/engines/types";
const CreatorsAndDocsView = lazy(() =>
  import("./CreatorsAndDocsView").then((m) => ({ default: m.CreatorsAndDocsView })),
);
const DevAndDataView = lazy(() => import("./DevAndDataView").then((m) => ({ default: m.DevAndDataView })));
const DevGrowthAndHardwareView = lazy(() =>
  import("./DevGrowthAndHardwareView").then((m) => ({ default: m.DevGrowthAndHardwareView })),
);
const FormulaAndCalcView = lazy(() => import("./FormulaAndCalcView").then((m) => ({ default: m.FormulaAndCalcView })));
const ImageAndDesignView = lazy(() => import("./ImageAndDesignView").then((m) => ({ default: m.ImageAndDesignView })));
const NewFeaturesView = lazy(() => import("./NewFeaturesView").then((m) => ({ default: m.NewFeaturesView })));
const PdfProView = lazy(() => import("./PdfProView").then((m) => ({ default: m.PdfProView })));
const SecurityFileMediaView = lazy(() =>
  import("./SecurityFileMediaView").then((m) => ({ default: m.SecurityFileMediaView })),
);
const TextAndMarkdownView = lazy(() =>
  import("./TextAndMarkdownView").then((m) => ({ default: m.TextAndMarkdownView })),
);

const FORMULA_CALC_IMPLS = new Set([
  "aspect-ratio",
  "cagr-calculator",
  "clamp-generator",
  "compound-interest",
  "discount-calculator",
  "dpi-calculator",
  "formula-calculator",
  "loan-calculator",
  "number-tools",
  "percentage-calculator",
  "ratio-calculator",
  "scientific-calculator",
  "scientific-calculator-pro",
  "spacing-calculator",
  "statistics-calculator",
  "time-calculator",
  "tip-calculator",
  "type-scale",
  "unit-converter",
]);

const TEXT_MARKDOWN_IMPLS = new Set([
  "case-converter",
  "fancy-text",
  "find-replace",
  "latex-editor",
  "line-numbers",
  "lorem-ipsum",
  "markdown-editor",
  "markdown-tools",
  "slug-generator",
  "text-analyzer",
  "text-cleaner",
  "text-redactor",
  "text-repeats",
  "whitespace-visualizer",
]);

const DEV_DATA_IMPLS = new Set([
  "base64",
  "browser-info",
  "chmod-calculator",
  "code-format",
  "code-playground",
  "cron-helper",
  "csv-convert",
  "csv-studio",
  "date-difference",
  "date-tools",
  "diff-checker",
  "encoding-converter",
  "git-tools",
  "html-entities",
  "json-csv",
  "json-studio",
  "json-transform",
  "keyboard-tester",
  "mock-data",
  "network-tools",
  "regex-tester",
  "regex-tools",
  "sql-formatter",
  "sql-tools",
  "timer",
  "timestamp-converter",
  "timezone-converter",
  "url-encoder",
  "url-tools",
  "user-agent",
  "uuid-generator",
  "xml-formatter",
  "yaml-formatter",
]);

const IMAGE_DESIGN_IMPLS = new Set([
  "background-remover",
  "barcode-generator",
  "batch-images",
  "code-to-image",
  "color-blindness-simulator",
  "color-extractor",
  "color-tools",
  "contact-sheet",
  "contrast-checker",
  "css-generator",
  "css-shadow",
  "favicon-generator",
  "font-inspector",
  "font-pairing",
  "gif-maker",
  "gradient-generator",
  "image-ascii",
  "image-caption",
  "image-combine",
  "image-compare",
  "image-compress",
  "image-convert",
  "image-effects",
  "image-metadata",
  "image-redact",
  "image-resize",
  "image-split",
  "image-transform",
  "image-viewer",
  "image-watermark",
  "pattern-generator",
  "photo-editor",
  "placeholder-image",
  "qr-generator",
  "qr-scanner",
  "screenshot-studio",
  "social-image",
  "sprite-sheet",
  "svg-tools",
]);

const PDF_PRO_IMPLS = new Set([
  "excel-to-pdf",
  "images-to-pdf",
  "office-to-pdf",
  "pdf-compare",
  "pdf-compress",
  "pdf-editor",
  "pdf-flatten",
  "pdf-images",
  "pdf-inspector",
  "pdf-layout",
  "pdf-merge",
  "pdf-page-numbers",
  "pdf-password",
  "pdf-present",
  "pdf-redact",
  "pdf-split",
  "pdf-stamp",
  "pdf-structure",
  "pdf-studio",
  "pdf-text-stats",
  "pdf-to-images",
  "pdf-to-text",
  "pdf-viewer",
  "pdf-watermark",
  "text-to-pdf",
]);

const NEW_FEATURES_IMPLS = new Set([
  "ai-background-cutout",
  "er-diagram-gen",
  "local-summarizer",
  "mermaid-studio",
  "offline-ocr",
  "p2p-webrtc-drop",
  "preset-url-builder",
  "smart-upscaler",
  "whiteboard-sketchpad",
]);

const CREATORS_DOCS_IMPLS = new Set([
  "email-signature-generator",
  "passport-photo",
  "resume-builder",
  "teleprompter",
  "voice-dictation",
]);

const DEV_GROWTH_HARDWARE_IMPLS = new Set([
  "hardware-tester",
  "json-to-schema",
  "og-meta-generator",
  "tailwind-palette-generator",
]);

export function ToolEngineRenderer(props: ToolComponentProps) {
  const { impl } = props.meta;

  if (CREATORS_DOCS_IMPLS.has(impl)) return <CreatorsAndDocsView {...props} />;
  if (DEV_GROWTH_HARDWARE_IMPLS.has(impl)) return <DevGrowthAndHardwareView {...props} />;
  if (NEW_FEATURES_IMPLS.has(impl)) return <NewFeaturesView {...props} />;
  if (FORMULA_CALC_IMPLS.has(impl)) return <FormulaAndCalcView {...props} />;
  if (TEXT_MARKDOWN_IMPLS.has(impl)) return <TextAndMarkdownView {...props} />;
  if (DEV_DATA_IMPLS.has(impl)) return <DevAndDataView {...props} />;
  if (IMAGE_DESIGN_IMPLS.has(impl)) return <ImageAndDesignView {...props} />;
  if (PDF_PRO_IMPLS.has(impl)) return <PdfProView {...props} />;

  return <SecurityFileMediaView {...props} />;
}
