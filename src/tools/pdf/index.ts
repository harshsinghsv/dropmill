import type { CategoryInfo, ToolMetadata } from "@/engines/types";

export const CATEGORY_INFO: CategoryInfo = {
  "id": "pdf",
  "name": "PDF",
  "title": "PDF tools",
  "description": "Work with PDFs privately. Merge, split, organize, sign and convert.",
  "accent": "red"
};

export const CATEGORY_TOOLS: ToolMetadata[] = [
  {
    "id": "images-to-pdf",
    "name": "Images to PDF",
    "description": "Combine images into a single PDF",
    "category": "pdf",
    "alsoIn": [
      "images"
    ],
    "impl": "images-to-pdf",
    "preset": null,
    "accepts": [
      "image"
    ],
    "multiple": true,
    "featured": false,
    "action": true,
    "priority": 50,
    "multiPriority": 112,
    "hint": null,
    "related": [],
    "keywords": [
      "jpg to pdf",
      "png to pdf",
      "images",
      "convert",
      "scan",
      "photos to pdf"
    ],
    "isNew": false
  },
  {
    "id": "pdf-editor",
    "name": "PDF Editor",
    "description": "Add text, images and signatures, fill forms, organize pages and redact PDFs",
    "category": "pdf",
    "alsoIn": [],
    "impl": "pdf-editor",
    "preset": null,
    "accepts": [
      "pdf"
    ],
    "multiple": true,
    "featured": true,
    "action": true,
    "priority": 99,
    "multiPriority": null,
    "hint": "Editing existing text is a visual replacement: the old words are covered and your new text is drawn on top. Pages with redactions are flattened into images, so the hidden content is really gone.",
    "related": [
      "pdf-studio",
      "pdf-redact",
      "pdf-merge",
      "pdf-split",
      "pdf-unlock",
      "pdf-compress"
    ],
    "keywords": [
      "edit pdf",
      "pdf editor",
      "edit pdf text",
      "add text to pdf",
      "sign pdf",
      "fill pdf form",
      "annotate pdf",
      "redact pdf",
      "highlight pdf",
      "add image to pdf",
      "pdf comments",
      "whiteout pdf"
    ],
    "isNew": false
  },
  {
    "id": "pdf-studio",
    "name": "PDF Studio",
    "description": "Organize, annotate, sign and watermark, all in one workspace",
    "category": "pdf",
    "alsoIn": [],
    "impl": "pdf-studio",
    "preset": null,
    "accepts": [
      "pdf"
    ],
    "multiple": true,
    "featured": true,
    "action": true,
    "priority": 100,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "pdf",
      "editor",
      "pages",
      "reorder",
      "rotate",
      "delete",
      "annotate",
      "sign",
      "watermark",
      "edit pdf"
    ],
    "isNew": false
  },
  {
    "id": "pdf-viewer",
    "name": "PDF Viewer",
    "description": "Fast, private PDF reading with zoom and search",
    "category": "pdf",
    "alsoIn": [],
    "impl": "pdf-viewer",
    "preset": null,
    "accepts": [
      "pdf"
    ],
    "multiple": false,
    "featured": false,
    "action": true,
    "priority": 95,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "view",
      "read",
      "open pdf",
      "reader",
      "viewer",
      "search"
    ],
    "isNew": false
  },
  {
    "id": "pdf-compress",
    "name": "Compress PDF",
    "description": "Reduce PDF file size locally",
    "category": "pdf",
    "alsoIn": [],
    "impl": "pdf-compress",
    "preset": null,
    "accepts": [
      "pdf"
    ],
    "multiple": false,
    "featured": true,
    "action": true,
    "priority": 75,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "compress",
      "reduce",
      "optimize",
      "smaller",
      "pdf size",
      "shrink"
    ],
    "isNew": false
  },
  {
    "id": "pdf-merge",
    "name": "Merge PDF",
    "description": "Combine multiple PDFs in any order",
    "category": "pdf",
    "alsoIn": [],
    "impl": "pdf-merge",
    "preset": null,
    "accepts": [
      "pdf"
    ],
    "multiple": true,
    "featured": true,
    "action": true,
    "priority": 90,
    "multiPriority": 120,
    "hint": null,
    "related": [],
    "keywords": [
      "merge",
      "combine",
      "join",
      "append",
      "pdf"
    ],
    "isNew": false
  },
  {
    "id": "pdf-split",
    "name": "Split PDF",
    "description": "Split by ranges, every page or every N pages",
    "category": "pdf",
    "alsoIn": [],
    "impl": "pdf-split",
    "preset": null,
    "accepts": [
      "pdf"
    ],
    "multiple": false,
    "featured": false,
    "action": true,
    "priority": 85,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "split",
      "separate",
      "pages",
      "range",
      "divide",
      "burst"
    ],
    "isNew": false
  },
  {
    "id": "pdf-extract",
    "name": "Extract Pages",
    "description": "Pick pages and save them as a new PDF",
    "category": "pdf",
    "alsoIn": [],
    "impl": "pdf-split",
    "preset": {
      "mode": "extract"
    },
    "accepts": [
      "pdf"
    ],
    "multiple": false,
    "featured": false,
    "action": true,
    "priority": 84,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "extract",
      "pick pages",
      "save pages",
      "select pages",
      "page extractor"
    ],
    "isNew": false
  },
  {
    "id": "pdf-delete-pages",
    "name": "Delete Pages",
    "description": "Remove unwanted pages",
    "category": "pdf",
    "alsoIn": [],
    "impl": "pdf-studio",
    "preset": {
      "focus": "delete"
    },
    "accepts": [
      "pdf"
    ],
    "multiple": true,
    "featured": false,
    "action": true,
    "priority": 70,
    "multiPriority": null,
    "hint": "Select pages (Shift-click for a range), press Delete, then Export PDF.",
    "related": [],
    "keywords": [
      "delete pages",
      "remove pages",
      "drop pages"
    ],
    "isNew": false
  },
  {
    "id": "pdf-reorder",
    "name": "Reorder Pages",
    "description": "Drag pages into a new order",
    "category": "pdf",
    "alsoIn": [],
    "impl": "pdf-studio",
    "preset": {
      "focus": "reorder"
    },
    "accepts": [
      "pdf"
    ],
    "multiple": true,
    "featured": false,
    "action": true,
    "priority": 69,
    "multiPriority": null,
    "hint": "Drag pages to reorder them, or select pages and press Alt+← / Alt+→.",
    "related": [],
    "keywords": [
      "reorder",
      "rearrange",
      "sort pages",
      "move pages"
    ],
    "isNew": false
  },
  {
    "id": "pdf-rotate",
    "name": "Rotate Pages",
    "description": "Turn individual pages or all of them",
    "category": "pdf",
    "alsoIn": [],
    "impl": "pdf-studio",
    "preset": {
      "focus": "rotate"
    },
    "accepts": [
      "pdf"
    ],
    "multiple": true,
    "featured": false,
    "action": true,
    "priority": 68,
    "multiPriority": null,
    "hint": "Select pages and press R to rotate right or Shift+R to rotate left.",
    "related": [],
    "keywords": [
      "rotate pdf",
      "turn pages",
      "landscape",
      "upside down"
    ],
    "isNew": false
  },
  {
    "id": "pdf-duplicate",
    "name": "Duplicate Pages",
    "description": "Copy pages within a document",
    "category": "pdf",
    "alsoIn": [],
    "impl": "pdf-studio",
    "preset": {
      "focus": "duplicate"
    },
    "accepts": [
      "pdf"
    ],
    "multiple": true,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": "Select pages and press ⌘D / Ctrl+D to duplicate them.",
    "related": [],
    "keywords": [
      "duplicate",
      "copy pages",
      "repeat"
    ],
    "isNew": false
  },
  {
    "id": "pdf-reverse",
    "name": "Reverse Pages",
    "description": "Flip the page order",
    "category": "pdf",
    "alsoIn": [],
    "impl": "pdf-studio",
    "preset": {
      "focus": "reverse"
    },
    "accepts": [
      "pdf"
    ],
    "multiple": true,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": "Choose Reverse in the panel, it reverses all pages, or only the selected ones.",
    "related": [],
    "keywords": [
      "reverse",
      "backwards",
      "invert order"
    ],
    "isNew": false
  },
  {
    "id": "pdf-organizer",
    "name": "Page Organizer",
    "description": "Visual page grid for any document",
    "category": "pdf",
    "alsoIn": [],
    "impl": "pdf-studio",
    "preset": {
      "focus": "organize"
    },
    "accepts": [
      "pdf"
    ],
    "multiple": true,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": "Drag to reorder. Select pages to rotate, duplicate, delete or extract them.",
    "related": [],
    "keywords": [
      "organize",
      "page manager",
      "thumbnails",
      "arrange"
    ],
    "isNew": false
  },
  {
    "id": "pdf-annotate",
    "name": "PDF Annotator",
    "description": "Highlight, underline, draw and comment",
    "category": "pdf",
    "alsoIn": [],
    "impl": "pdf-studio",
    "preset": {
      "focus": "annotate"
    },
    "accepts": [
      "pdf"
    ],
    "multiple": true,
    "featured": false,
    "action": true,
    "priority": 72,
    "multiPriority": null,
    "hint": "Drag over words to highlight or underline them. Other PDF apps can edit the comments you save.",
    "related": [],
    "keywords": [
      "annotate",
      "highlight",
      "underline",
      "strikethrough",
      "draw",
      "comment",
      "markup"
    ],
    "isNew": false
  },
  {
    "id": "pdf-sign",
    "name": "Sign PDF",
    "description": "Draw or type a signature and place it",
    "category": "pdf",
    "alsoIn": [],
    "impl": "pdf-studio",
    "preset": {
      "focus": "sign"
    },
    "accepts": [
      "pdf"
    ],
    "multiple": true,
    "featured": false,
    "action": true,
    "priority": 73,
    "multiPriority": null,
    "hint": "Open a page, choose Signature in the tool rail, then drag it into place.",
    "related": [],
    "keywords": [
      "sign",
      "signature",
      "e-sign",
      "initials",
      "fill"
    ],
    "isNew": false
  },
  {
    "id": "pdf-to-images",
    "name": "PDF to Images",
    "description": "Render pages to PNG or JPEG at any DPI",
    "category": "pdf",
    "alsoIn": [
      "images"
    ],
    "impl": "pdf-to-images",
    "preset": null,
    "accepts": [
      "pdf"
    ],
    "multiple": false,
    "featured": false,
    "action": true,
    "priority": 70,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "pdf to png",
      "pdf to jpg",
      "render",
      "rasterize",
      "convert",
      "export pages",
      "pdf to image"
    ],
    "isNew": false
  },
  {
    "id": "pdf-to-text",
    "name": "PDF to Text",
    "description": "Extract the text layer from every page",
    "category": "pdf",
    "alsoIn": [
      "text"
    ],
    "impl": "pdf-to-text",
    "preset": null,
    "accepts": [
      "pdf"
    ],
    "multiple": false,
    "featured": false,
    "action": true,
    "priority": 65,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "pdf to text",
      "extract text",
      "copy text",
      "txt",
      "ocr"
    ],
    "isNew": false
  },
  {
    "id": "pdf-inspector",
    "name": "PDF Metadata",
    "description": "View and edit title, author and document info",
    "category": "pdf",
    "alsoIn": [],
    "impl": "pdf-inspector",
    "preset": null,
    "accepts": [
      "pdf"
    ],
    "multiple": false,
    "featured": false,
    "action": true,
    "priority": 50,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "metadata",
      "properties",
      "title",
      "author",
      "producer",
      "info",
      "pdf info"
    ],
    "isNew": false
  },
  {
    "id": "pdf-remove-metadata",
    "name": "Remove PDF Metadata",
    "description": "Strip author, software and XMP metadata",
    "category": "pdf",
    "alsoIn": [
      "security"
    ],
    "impl": "pdf-inspector",
    "preset": {
      "view": "strip"
    },
    "accepts": [
      "pdf"
    ],
    "multiple": false,
    "featured": false,
    "action": true,
    "priority": 45,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "remove metadata",
      "strip",
      "anonymize",
      "privacy",
      "clean pdf"
    ],
    "isNew": false
  },
  {
    "id": "pdf-size-analyzer",
    "name": "PDF Size Analyzer",
    "description": "See what makes a PDF large: images, fonts, pages",
    "category": "pdf",
    "alsoIn": [],
    "impl": "pdf-inspector",
    "preset": {
      "view": "size"
    },
    "accepts": [
      "pdf"
    ],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": 44,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "size",
      "analyze",
      "why is my pdf large",
      "images",
      "fonts",
      "breakdown"
    ],
    "isNew": false
  },
  {
    "id": "pdf-watermark",
    "name": "Add Watermark",
    "description": "Stamp text diagonally across pages",
    "category": "pdf",
    "alsoIn": [],
    "impl": "pdf-watermark",
    "preset": null,
    "accepts": [
      "pdf"
    ],
    "multiple": false,
    "featured": false,
    "action": true,
    "priority": 55,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "watermark",
      "stamp",
      "confidential",
      "draft",
      "overlay"
    ],
    "isNew": false
  },
  {
    "id": "pdf-page-numbers",
    "name": "Add Page Numbers",
    "description": "Number pages with your choice of format and position",
    "category": "pdf",
    "alsoIn": [],
    "impl": "pdf-page-numbers",
    "preset": null,
    "accepts": [
      "pdf"
    ],
    "multiple": false,
    "featured": false,
    "action": true,
    "priority": 54,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "page numbers",
      "numbering",
      "pagination",
      "footer",
      "bates"
    ],
    "isNew": false
  },
  {
    "id": "pdf-images",
    "name": "Extract PDF Images",
    "description": "Save the images embedded inside a PDF",
    "category": "pdf",
    "alsoIn": [
      "images"
    ],
    "impl": "pdf-images",
    "preset": null,
    "accepts": [
      "pdf"
    ],
    "multiple": false,
    "featured": false,
    "action": true,
    "priority": 40,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "extract images",
      "save images",
      "embedded",
      "photos from pdf",
      "jpg"
    ],
    "isNew": false
  },
  {
    "id": "pdf-screenshot",
    "name": "PDF Screenshot",
    "description": "Capture a region of a page as a crisp PNG",
    "category": "pdf",
    "alsoIn": [],
    "impl": "pdf-viewer",
    "preset": {
      "capture": true
    },
    "accepts": [
      "pdf"
    ],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": 35,
    "multiPriority": null,
    "hint": "Drag a rectangle on any page to capture it.",
    "related": [],
    "keywords": [
      "screenshot",
      "capture",
      "snip",
      "region",
      "clip",
      "crop page"
    ],
    "isNew": false
  },
  {
    "id": "pdf-delete-blank",
    "name": "Remove Pages by Range",
    "description": "Drop page ranges like 2-4, 9",
    "category": "pdf",
    "alsoIn": [],
    "impl": "pdf-split",
    "preset": {
      "mode": "remove"
    },
    "accepts": [
      "pdf"
    ],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": 30,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "remove range",
      "delete range",
      "cut pages"
    ],
    "isNew": false
  },
  {
    "id": "pdf-compare",
    "name": "Compare PDFs",
    "description": "Side-by-side, overlay, blink and difference views with per-page change scores",
    "category": "pdf",
    "alsoIn": [],
    "impl": "pdf-compare",
    "preset": null,
    "accepts": [
      "pdf"
    ],
    "multiple": true,
    "featured": false,
    "action": true,
    "priority": 40,
    "multiPriority": 95,
    "hint": null,
    "related": [
      "pdf-viewer",
      "diff-checker",
      "image-compare"
    ],
    "keywords": [
      "compare pdf",
      "pdf diff",
      "difference",
      "changes",
      "redline",
      "versions"
    ],
    "isNew": false
  },
  {
    "id": "pdf-redact",
    "name": "Redact PDF",
    "description": "Draw blackouts over sensitive areas and export every page as an image-only PDF.",
    "category": "pdf",
    "alsoIn": [
      "security"
    ],
    "impl": "pdf-redact",
    "preset": null,
    "accepts": [
      "pdf"
    ],
    "multiple": false,
    "featured": false,
    "action": true,
    "priority": 60,
    "multiPriority": null,
    "hint": null,
    "related": [
      "pdf-remove-metadata",
      "image-redact",
      "text-redactor"
    ],
    "keywords": [
      "redact pdf",
      "black out",
      "censor",
      "remove sensitive",
      "secure redaction",
      "privacy"
    ],
    "isNew": false
  },
  {
    "id": "pdf-header-footer",
    "name": "PDF Header & Footer",
    "description": "Add file name, dates and page numbers to the top and bottom",
    "category": "pdf",
    "alsoIn": [],
    "impl": "pdf-stamp",
    "preset": {
      "mode": "header-footer"
    },
    "accepts": [
      "pdf"
    ],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "header",
      "footer",
      "pdf header",
      "pdf footer",
      "running head"
    ],
    "isNew": false
  },
  {
    "id": "pdf-add-date",
    "name": "Add Date to PDF",
    "description": "Stamp today’s (or any) date on every page",
    "category": "pdf",
    "alsoIn": [],
    "impl": "pdf-stamp",
    "preset": {
      "mode": "date"
    },
    "accepts": [
      "pdf"
    ],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "date stamp",
      "add date",
      "dated pdf"
    ],
    "isNew": false
  },
  {
    "id": "pdf-bates",
    "name": "Bates Numbering",
    "description": "Sequential legal numbering like ACME-000001",
    "category": "pdf",
    "alsoIn": [],
    "impl": "pdf-stamp",
    "preset": {
      "mode": "bates"
    },
    "accepts": [
      "pdf"
    ],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "bates",
      "bates numbering",
      "legal numbering",
      "discovery",
      "exhibit"
    ],
    "isNew": false
  },
  {
    "id": "pdf-flatten",
    "name": "Flatten PDF Form",
    "description": "Turn filled-in form fields into fixed page content",
    "category": "pdf",
    "alsoIn": [],
    "impl": "pdf-flatten",
    "preset": null,
    "accepts": [
      "pdf"
    ],
    "multiple": false,
    "featured": false,
    "action": true,
    "priority": 20,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "flatten",
      "flatten form",
      "acroform",
      "fillable",
      "lock form"
    ],
    "isNew": false
  },
  {
    "id": "pdf-structure",
    "name": "PDF Structure Inspector",
    "description": "Version, pages, fonts, attachments, color spaces and annotations",
    "category": "pdf",
    "alsoIn": [],
    "impl": "pdf-structure",
    "preset": null,
    "accepts": [
      "pdf"
    ],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [
      "pdf-inspector",
      "pdf-size-analyzer",
      "pdf-fonts"
    ],
    "keywords": [
      "pdf structure",
      "pdf info",
      "inspect pdf",
      "pdf details"
    ],
    "isNew": false
  },
  {
    "id": "pdf-page-counter",
    "name": "PDF Page Counter",
    "description": "How many pages: plus paper sizes and orientation",
    "category": "pdf",
    "alsoIn": [],
    "impl": "pdf-structure",
    "preset": {
      "tab": "overview"
    },
    "accepts": [
      "pdf"
    ],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "page count",
      "how many pages",
      "count pages"
    ],
    "isNew": false
  },
  {
    "id": "pdf-page-dimensions",
    "name": "PDF Page Size & Orientation",
    "description": "Exact size, paper name, rotation and boxes for every page",
    "category": "pdf",
    "alsoIn": [],
    "impl": "pdf-structure",
    "preset": {
      "tab": "pages"
    },
    "accepts": [
      "pdf"
    ],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "page size",
      "dimensions",
      "orientation",
      "a4 or letter",
      "media box",
      "landscape"
    ],
    "isNew": false
  },
  {
    "id": "pdf-version",
    "name": "PDF Version Checker",
    "description": "PDF version, encryption, tagging and fast web view",
    "category": "pdf",
    "alsoIn": [],
    "impl": "pdf-structure",
    "preset": {
      "tab": "overview"
    },
    "accepts": [
      "pdf"
    ],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "pdf version",
      "pdf/a",
      "encrypted",
      "tagged pdf",
      "linearized"
    ],
    "isNew": false
  },
  {
    "id": "pdf-fonts",
    "name": "PDF Font Inspector",
    "description": "Which fonts are used, embedded or substituted",
    "category": "pdf",
    "alsoIn": [],
    "impl": "pdf-structure",
    "preset": {
      "tab": "fonts"
    },
    "accepts": [
      "pdf"
    ],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "pdf fonts",
      "embedded fonts",
      "font list",
      "missing fonts"
    ],
    "isNew": false
  },
  {
    "id": "pdf-attachments",
    "name": "PDF Attachment Extractor",
    "description": "List and save files embedded inside a PDF",
    "category": "pdf",
    "alsoIn": [],
    "impl": "pdf-structure",
    "preset": {
      "tab": "attachments"
    },
    "accepts": [
      "pdf"
    ],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "pdf attachments",
      "embedded files",
      "extract attachment",
      "portfolio"
    ],
    "isNew": false
  },
  {
    "id": "pdf-color-space",
    "name": "PDF Color Space Inspector",
    "description": "Image color spaces (RGB, CMYK, gray) and annotation types",
    "category": "pdf",
    "alsoIn": [],
    "impl": "pdf-structure",
    "preset": {
      "tab": "images"
    },
    "accepts": [
      "pdf"
    ],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "color space",
      "cmyk",
      "rgb",
      "print ready"
    ],
    "isNew": false
  },
  {
    "id": "text-to-pdf",
    "name": "Text to PDF",
    "description": "Turn plain text into a clean, paginated PDF",
    "category": "pdf",
    "alsoIn": [
      "text"
    ],
    "impl": "text-to-pdf",
    "preset": {
      "source": "text"
    },
    "accepts": [
      "text"
    ],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "text to pdf",
      "txt to pdf",
      "notes to pdf",
      "convert text"
    ],
    "isNew": false
  },
  {
    "id": "markdown-to-pdf",
    "name": "Markdown to PDF",
    "description": "Print Markdown as a styled PDF (any language)",
    "category": "pdf",
    "alsoIn": [
      "text"
    ],
    "impl": "text-to-pdf",
    "preset": {
      "source": "markdown"
    },
    "accepts": [
      "markdown"
    ],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "markdown to pdf",
      "md to pdf",
      "readme to pdf"
    ],
    "isNew": false
  },
  {
    "id": "docx-to-pdf",
    "name": "Word to PDF",
    "description": "Convert Word documents (DOCX) to PDF with selectable text",
    "category": "pdf",
    "alsoIn": [],
    "impl": "office-to-pdf",
    "preset": {
      "kind": "docx"
    },
    "accepts": [],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": "Layout follows the document closely (text, tables, images, headers). Old .doc files need to be saved as .docx first.",
    "related": [
      "pdf-merge",
      "pdf-compress",
      "pptx-to-pdf"
    ],
    "keywords": [
      "word to pdf",
      "docx to pdf",
      "doc to pdf",
      "convert word to pdf",
      "word document to pdf",
      "microsoft word to pdf"
    ],
    "isNew": false
  },
  {
    "id": "pptx-to-pdf",
    "name": "PowerPoint to PDF",
    "description": "Convert PowerPoint slides (PPTX) to a PDF, one slide per page",
    "category": "pdf",
    "alsoIn": [],
    "impl": "office-to-pdf",
    "preset": {
      "kind": "pptx"
    },
    "accepts": [],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": "Slides keep their text, shapes, images and charts; animations become still slides. Old .ppt files need to be saved as .pptx first.",
    "related": [
      "pdf-merge",
      "pdf-compress",
      "docx-to-pdf"
    ],
    "keywords": [
      "ppt to pdf",
      "pptx to pdf",
      "powerpoint to pdf",
      "slides to pdf",
      "presentation to pdf",
      "convert ppt to pdf"
    ],
    "isNew": false
  },
  {
    "id": "xlsx-to-pdf",
    "name": "Excel to PDF",
    "description": "Convert Excel spreadsheets (XLSX) and CSV files to PDF",
    "category": "pdf",
    "alsoIn": [],
    "impl": "excel-to-pdf",
    "preset": null,
    "accepts": [],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": "Keeps number formats, merged cells, colours, borders and images. Choose sheets, paper, orientation and fit to width. Charts aren’t drawn yet; old .xls files need saving as .xlsx first.",
    "related": [
      "docx-to-pdf",
      "pptx-to-pdf",
      "pdf-merge"
    ],
    "keywords": [
      "excel to pdf",
      "xlsx to pdf",
      "xls to pdf",
      "spreadsheet to pdf",
      "csv to pdf",
      "convert excel to pdf",
      "sheet to pdf",
      "excel pdf converter"
    ],
    "isNew": false
  },
  {
    "id": "html-to-pdf",
    "name": "HTML to PDF",
    "description": "Print sanitized HTML as a PDF via your browser",
    "category": "pdf",
    "alsoIn": [
      "developer"
    ],
    "impl": "text-to-pdf",
    "preset": {
      "source": "html"
    },
    "accepts": [
      "html"
    ],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "html to pdf",
      "webpage to pdf",
      "print html"
    ],
    "isNew": false
  },
  {
    "id": "pdf-word-counter",
    "name": "PDF Word Counter",
    "description": "Words, characters, reading time and per-page counts",
    "category": "pdf",
    "alsoIn": [],
    "impl": "pdf-text-stats",
    "preset": {
      "mode": "stats"
    },
    "accepts": [
      "pdf"
    ],
    "multiple": false,
    "featured": false,
    "action": true,
    "priority": 15,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "pdf word count",
      "count words pdf",
      "reading time",
      "character count"
    ],
    "isNew": false
  },
  {
    "id": "pdf-to-html",
    "name": "PDF to HTML",
    "description": "Convert the text layer into simple semantic HTML",
    "category": "pdf",
    "alsoIn": [],
    "impl": "pdf-text-stats",
    "preset": {
      "mode": "html"
    },
    "accepts": [
      "pdf"
    ],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "pdf to html",
      "convert pdf",
      "pdf to web"
    ],
    "isNew": false
  },
  {
    "id": "pdf-presentation",
    "name": "PDF Presentation Mode",
    "description": "Full-screen slides with keyboard navigation",
    "category": "pdf",
    "alsoIn": [],
    "impl": "pdf-present",
    "preset": null,
    "accepts": [
      "pdf"
    ],
    "multiple": false,
    "featured": false,
    "action": true,
    "priority": 20,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "present",
      "slides",
      "presentation",
      "fullscreen",
      "slideshow",
      "kiosk"
    ],
    "isNew": false
  },
  {
    "id": "pdf-to-webp",
    "name": "PDF to WebP",
    "description": "Render pages as WebP images (where the browser supports it)",
    "category": "pdf",
    "alsoIn": [],
    "impl": "pdf-to-images",
    "preset": {
      "format": "image/webp"
    },
    "accepts": [
      "pdf"
    ],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "pdf to webp",
      "webp"
    ],
    "isNew": false
  },
  {
    "id": "pdf-to-jpg",
    "name": "PDF to JPG",
    "description": "Render pages as JPEG images",
    "category": "pdf",
    "alsoIn": [],
    "impl": "pdf-to-images",
    "preset": {
      "format": "image/jpeg"
    },
    "accepts": [
      "pdf"
    ],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "pdf to jpg",
      "pdf to jpeg",
      "convert pdf to image"
    ],
    "isNew": false
  },
  {
    "id": "pdf-to-png",
    "name": "PDF to PNG",
    "description": "Render pages as lossless PNG images",
    "category": "pdf",
    "alsoIn": [],
    "impl": "pdf-to-images",
    "preset": {
      "format": "image/png"
    },
    "accepts": [
      "pdf"
    ],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "pdf to png",
      "convert pdf"
    ],
    "isNew": false
  },
  {
    "id": "pdf-extract-odd-even",
    "name": "Extract Odd or Even Pages",
    "description": "Split out odd or even pages (e.g. for duplex scans)",
    "category": "pdf",
    "alsoIn": [],
    "impl": "pdf-split",
    "preset": {
      "mode": "extract"
    },
    "accepts": [
      "pdf"
    ],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": "Type “odd” or “even” as the page range.",
    "related": [],
    "keywords": [
      "odd pages",
      "even pages",
      "duplex",
      "every other page"
    ],
    "isNew": false
  },
  {
    "id": "pdf-unlock",
    "name": "Unlock PDF",
    "description": "Remove a PDF’s password or printing/copying restrictions",
    "category": "pdf",
    "alsoIn": [
      "security"
    ],
    "impl": "pdf-password",
    "preset": {
      "mode": "unlock"
    },
    "accepts": [
      "pdf"
    ],
    "multiple": false,
    "featured": false,
    "action": true,
    "priority": 60,
    "multiPriority": null,
    "hint": null,
    "related": [
      "pdf-protect",
      "pdf-change-password",
      "pdf-restrict"
    ],
    "keywords": [
      "unlock pdf",
      "remove pdf password",
      "decrypt pdf",
      "pdf password remover",
      "unprotect pdf",
      "remove restrictions",
      "pdf security",
      "open protected pdf"
    ],
    "isNew": false
  },
  {
    "id": "pdf-protect",
    "name": "Protect PDF",
    "description": "Encrypt a PDF with a password (AES-256)",
    "category": "pdf",
    "alsoIn": [
      "security"
    ],
    "impl": "pdf-password",
    "preset": {
      "mode": "protect"
    },
    "accepts": [
      "pdf"
    ],
    "multiple": false,
    "featured": false,
    "action": true,
    "priority": 45,
    "multiPriority": null,
    "hint": null,
    "related": [
      "pdf-unlock",
      "pdf-restrict",
      "encrypt-file"
    ],
    "keywords": [
      "protect pdf",
      "password protect pdf",
      "encrypt pdf",
      "lock pdf",
      "secure pdf",
      "aes pdf",
      "pdf password"
    ],
    "isNew": false
  },
  {
    "id": "pdf-change-password",
    "name": "Change PDF Password",
    "description": "Replace the password or permissions of a protected PDF",
    "category": "pdf",
    "alsoIn": [
      "security"
    ],
    "impl": "pdf-password",
    "preset": {
      "mode": "change"
    },
    "accepts": [
      "pdf"
    ],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "change pdf password",
      "new pdf password",
      "reset pdf password",
      "re-encrypt pdf"
    ],
    "isNew": false
  },
  {
    "id": "pdf-restrict",
    "name": "Restrict PDF Permissions",
    "description": "Block copying, editing or printing without an open password",
    "category": "pdf",
    "alsoIn": [
      "security"
    ],
    "impl": "pdf-password",
    "preset": {
      "mode": "restrict"
    },
    "accepts": [
      "pdf"
    ],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "pdf permissions",
      "disable copy pdf",
      "prevent printing",
      "no edit pdf",
      "owner password",
      "restrict pdf"
    ],
    "isNew": false
  },
  {
    "id": "pdf-n-up",
    "name": "N-up PDF (Pages per Sheet)",
    "description": "Put 2, 4, 6, 9 or 16 pages on each sheet to save paper",
    "category": "pdf",
    "alsoIn": [],
    "impl": "pdf-layout",
    "preset": {
      "mode": "nup"
    },
    "accepts": [
      "pdf"
    ],
    "multiple": false,
    "featured": false,
    "action": true,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [
      "pdf-booklet",
      "pdf-resize"
    ],
    "keywords": [
      "n-up",
      "2 up",
      "4 up",
      "pages per sheet",
      "multiple pages per page",
      "handout",
      "print multiple pages",
      "imposition"
    ],
    "isNew": false
  },
  {
    "id": "pdf-booklet",
    "name": "PDF Booklet Maker",
    "description": "Impose pages for printing and folding into a booklet",
    "category": "pdf",
    "alsoIn": [],
    "impl": "pdf-layout",
    "preset": {
      "mode": "booklet"
    },
    "accepts": [
      "pdf"
    ],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [
      "pdf-n-up"
    ],
    "keywords": [
      "booklet",
      "saddle stitch",
      "zine",
      "imposition",
      "fold",
      "brochure",
      "print booklet"
    ],
    "isNew": false
  },
  {
    "id": "pdf-crop",
    "name": "Crop PDF",
    "description": "Trim page margins, with automatic white-space detection",
    "category": "pdf",
    "alsoIn": [],
    "impl": "pdf-layout",
    "preset": {
      "mode": "crop"
    },
    "accepts": [
      "pdf"
    ],
    "multiple": false,
    "featured": false,
    "action": true,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "crop pdf",
      "trim pdf",
      "remove margins",
      "cut pdf margins",
      "crop box",
      "white space"
    ],
    "isNew": false
  },
  {
    "id": "pdf-resize",
    "name": "Resize PDF Pages",
    "description": "Scale pages to A4, Letter, A3, A5 or Legal",
    "category": "pdf",
    "alsoIn": [],
    "impl": "pdf-layout",
    "preset": {
      "mode": "resize"
    },
    "accepts": [
      "pdf"
    ],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "resize pdf",
      "a4 to letter",
      "letter to a4",
      "change page size",
      "scale pdf",
      "paper size",
      "fit to page"
    ],
    "isNew": false
  },
  {
    "id": "pdf-margins",
    "name": "Add Margins to PDF",
    "description": "Add white space around pages for binding or notes",
    "category": "pdf",
    "alsoIn": [],
    "impl": "pdf-layout",
    "preset": {
      "mode": "margins"
    },
    "accepts": [
      "pdf"
    ],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "add margins",
      "pdf margin",
      "binding margin",
      "white border",
      "padding pdf",
      "gutter"
    ],
    "isNew": false
  },
  {
    "id": "pdf-interleave",
    "name": "Merge Front & Back Scans",
    "description": "Interleave two PDFs: front 1, back 1, front 2…",
    "category": "pdf",
    "alsoIn": [],
    "impl": "pdf-layout",
    "preset": {
      "mode": "alternate"
    },
    "accepts": [
      "pdf"
    ],
    "multiple": true,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "interleave",
      "alternate",
      "duplex scan",
      "front and back",
      "collate",
      "mix pages",
      "double sided scan",
      "merge alternating"
    ],
    "isNew": false
  }
];

export const TOOL_MAP: Record<string, ToolMetadata> = Object.fromEntries(
  CATEGORY_TOOLS.map((t) => [t.id, t])
);
