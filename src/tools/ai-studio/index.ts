import type { CategoryInfo, ToolMetadata } from "@/engines/types";

export const CATEGORY_INFO: CategoryInfo = {
  "id": "ai-studio",
  "name": "AI Studio",
  "title": "On-device AI tools",
  "description": "Transcribe audio, read images, summarize text and edit photos on your device.",
  "accent": "purple"
};

export const CATEGORY_TOOLS: ToolMetadata[] = [
  {
    "id": "offline-ocr",
    "name": "Offline OCR Scanner",
    "description": "Extract editable text from images, scans, and receipts locally using Tesseract WASM",
    "category": "ai-studio",
    "alsoIn": [
      "images",
      "text"
    ],
    "impl": "offline-ocr",
    "preset": null,
    "accepts": [
      "image"
    ],
    "multiple": false,
    "featured": true,
    "action": true,
    "priority": 99,
    "multiPriority": null,
    "hint": "Powered on-device by Tesseract.js with zero cloud upload",
    "related": [
      "word-counter",
      "local-summarizer"
    ],
    "keywords": [
      "ocr",
      "tesseract",
      "scan",
      "extract",
      "text",
      "image",
      "receipt",
      "ai",
      "offline"
    ],
    "isNew": true
  },
  {
    "id": "ai-background-cutout",
    "name": "Background color remover",
    "description": "Remove a solid background by matching its color and export a transparent PNG.",
    "category": "ai-studio",
    "alsoIn": [
      "images",
      "design"
    ],
    "impl": "ai-background-cutout",
    "preset": null,
    "accepts": [
      "image"
    ],
    "multiple": false,
    "featured": true,
    "action": true,
    "priority": 96,
    "multiPriority": null,
    "hint": "Creates transparent cutouts directly in memory",
    "related": [
      "background-remover",
      "photo-editor"
    ],
    "keywords": [
      "ai",
      "cutout",
      "background",
      "remove",
      "transparent",
      "png",
      "subject"
    ],
    "isNew": true
  },
  {
    "id": "smart-upscaler",
    "name": "Image upscaler",
    "description": "Resize images with high-quality browser smoothing and preview the result.",
    "category": "ai-studio",
    "alsoIn": [
      "images"
    ],
    "impl": "smart-upscaler",
    "preset": {
      "scale": 2
    },
    "accepts": [
      "image"
    ],
    "multiple": false,
    "featured": true,
    "action": true,
    "priority": 92,
    "multiPriority": null,
    "hint": "Upscales crisp UI graphics, icons, and photos offline",
    "related": [
      "resize-image",
      "image-compressor"
    ],
    "keywords": [
      "upscale",
      "2x",
      "super resolution",
      "hd",
      "sharpen",
      "enlarge",
      "ai"
    ],
    "isNew": true
  },
  {
    "id": "local-summarizer",
    "name": "Local Article & Note Summarizer",
    "description": "Extract top sentences and frequent keywords from long text 100% locally",
    "category": "ai-studio",
    "alsoIn": [
      "text"
    ],
    "impl": "local-summarizer",
    "preset": null,
    "accepts": [
      "text",
      "markdown"
    ],
    "multiple": false,
    "featured": true,
    "action": true,
    "priority": 94,
    "multiPriority": null,
    "hint": "Extractive summarization without LLM API calls",
    "related": [
      "offline-ocr",
      "word-counter"
    ],
    "keywords": [
      "summarize",
      "tldr",
      "keywords",
      "tfidf",
      "extract",
      "ai",
      "notes"
    ],
    "isNew": true
  },
  {
    "id": "voice-dictation",
    "name": "Voice transcription",
    "description": "Record a voice note or open an audio file, then transcribe it locally with Whisper.",
    "category": "ai-studio",
    "alsoIn": [
      "text",
      "media"
    ],
    "impl": "voice-dictation",
    "preset": null,
    "accepts": ["audio"],
    "multiple": false,
    "featured": true,
    "action": true,
    "priority": 97,
    "multiPriority": null,
    "hint": "Pipes your transcript directly into Summarizer or Teleprompter",
    "related": [
      "local-summarizer",
      "teleprompter"
    ],
    "keywords": [
      "voice",
      "speech",
      "dictation",
      "transcribe",
      "mic",
      "notes",
      "ai"
    ],
    "isNew": true
  }
];

export const TOOL_MAP: Record<string, ToolMetadata> = Object.fromEntries(
  CATEGORY_TOOLS.map((t) => [t.id, t])
);
