import { lazy } from "react";
import type { ToolComponentProps } from "@/engines/types";
import { LOADERS, SCREENS } from "./FormTools";
import { formGroup } from "./forms/routes.ts";

const loadLiveTools = () => import("./LiveTools").then((m) => ({ default: m.LiveTools }));
const LiveTools = lazy(loadLiveTools);
const LIVE_IMPLS = new Set(["timer", "code-playground", "image-redact"]);
const loadPdfDesk = () => import("./PdfDesk").then((m) => ({ default: m.PdfDesk }));
const loadPdfEditor = () => import("./PdfEditor").then((m) => ({ default: m.PdfEditor }));
const PdfDesk = lazy(loadPdfDesk);
const PdfEditor = lazy(loadPdfEditor);
const PDF_DESK_IMPLS = new Set(["pdf-viewer", "pdf-present"]);
const isPdfEditor = (id: string) => id === "pdf-editor" || id === "pdf-annotate";
const loadCreatorsAndDocs = () => import("./CreatorsAndDocsView").then((m) => ({ default: m.CreatorsAndDocsView }));
const loadDevAndData = () => import("./DevAndDataView").then((m) => ({ default: m.DevAndDataView }));
const loadDevGrowthAndHardware = () =>
  import("./DevGrowthAndHardwareView").then((m) => ({ default: m.DevGrowthAndHardwareView }));
const loadFormulaAndCalc = () => import("./FormulaAndCalcView").then((m) => ({ default: m.FormulaAndCalcView }));
const loadImageAndDesign = () => import("./ImageAndDesignView").then((m) => ({ default: m.ImageAndDesignView }));
const loadNewFeatures = () => import("./NewFeaturesView").then((m) => ({ default: m.NewFeaturesView }));
const loadPdfPro = () => import("./PdfProView").then((m) => ({ default: m.PdfProView }));
const loadSecurityFileMedia = () =>
  import("./SecurityFileMediaView").then((m) => ({ default: m.SecurityFileMediaView }));
const loadTextAndMarkdown = () => import("./TextAndMarkdownView").then((m) => ({ default: m.TextAndMarkdownView }));

const CreatorsAndDocsView = lazy(loadCreatorsAndDocs);
const DevAndDataView = lazy(loadDevAndData);
const DevGrowthAndHardwareView = lazy(loadDevGrowthAndHardware);
const FormulaAndCalcView = lazy(loadFormulaAndCalc);
const ImageAndDesignView = lazy(loadImageAndDesign);
const NewFeaturesView = lazy(loadNewFeatures);
const PdfProView = lazy(loadPdfPro);
const SecurityFileMediaView = lazy(loadSecurityFileMedia);
const TextAndMarkdownView = lazy(loadTextAndMarkdown);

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
  "pdf-flatten",
  "pdf-images",
  "pdf-inspector",
  "pdf-layout",
  "pdf-merge",
  "pdf-page-numbers",
  "pdf-redact",
  "pdf-split",
  "pdf-stamp",
  "pdf-structure",
  "pdf-studio",
  "pdf-text-stats",
  "pdf-to-images",
  "pdf-to-text",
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

export function preloadEngine(impl: string, id: string) {
  const group = formGroup({ id, impl });
  if (group) {
    void import("./ToolForm");
    void LOADERS[group]();
  } else if (LIVE_IMPLS.has(impl)) void loadLiveTools();
  else if (PDF_DESK_IMPLS.has(impl)) void loadPdfDesk();
  else if (isPdfEditor(id)) void loadPdfEditor();
  else if (CREATORS_DOCS_IMPLS.has(impl)) void loadCreatorsAndDocs();
  else if (DEV_GROWTH_HARDWARE_IMPLS.has(impl)) void loadDevGrowthAndHardware();
  else if (NEW_FEATURES_IMPLS.has(impl)) void loadNewFeatures();
  else if (FORMULA_CALC_IMPLS.has(impl)) void loadFormulaAndCalc();
  else if (TEXT_MARKDOWN_IMPLS.has(impl)) void loadTextAndMarkdown();
  else if (DEV_DATA_IMPLS.has(impl)) void loadDevAndData();
  else if (IMAGE_DESIGN_IMPLS.has(impl)) void loadImageAndDesign();
  else if (PDF_PRO_IMPLS.has(impl)) void loadPdfPro();
  else void loadSecurityFileMedia();
}

export function ToolEngineRenderer(props: ToolComponentProps) {
  const { impl } = props.meta;
  const group = formGroup(props.meta);
  if (group) {
    const Screen = SCREENS[group];
    return <Screen {...props} />;
  }
  if (LIVE_IMPLS.has(impl)) return <LiveTools {...props} />;
  if (PDF_DESK_IMPLS.has(impl)) return <PdfDesk key={props.meta.id} {...props} />;
  if (isPdfEditor(props.meta.id)) return <PdfEditor key={props.meta.id} {...props} />;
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
