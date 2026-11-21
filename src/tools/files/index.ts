import type { CategoryInfo, ToolMetadata } from "@/engines/types";

export const CATEGORY_INFO: CategoryInfo = {
  "id": "files",
  "name": "Files",
  "title": "File tools",
  "description": "Inspect, archive, rename, compare and analyze files.",
  "accent": "orange"
};

export const CATEGORY_TOOLS: ToolMetadata[] = [
  {
    "id": "batch-images",
    "name": "Batch Image Processor",
    "description": "Resize, convert and compress many images to a ZIP",
    "category": "files",
    "alsoIn": [
      "images"
    ],
    "impl": "batch-images",
    "preset": null,
    "accepts": [
      "image"
    ],
    "multiple": true,
    "featured": false,
    "action": true,
    "priority": 60,
    "multiPriority": 115,
    "hint": null,
    "related": [],
    "keywords": [
      "batch",
      "bulk",
      "multiple",
      "images",
      "resize",
      "convert",
      "compress",
      "zip"
    ],
    "isNew": false
  },
  {
    "id": "file-inspector",
    "name": "File Inspector",
    "description": "Type, signature, metadata and hex for any file",
    "category": "files",
    "alsoIn": [
      "security"
    ],
    "impl": "file-inspector",
    "preset": null,
    "accepts": [
      "any"
    ],
    "multiple": false,
    "featured": true,
    "action": true,
    "priority": 60,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "file",
      "metadata",
      "mime",
      "inspect",
      "info",
      "hex",
      "magic number",
      "metadata inspector"
    ],
    "isNew": false
  },
  {
    "id": "zip-tool",
    "name": "ZIP Extractor",
    "description": "Browse a ZIP and extract selected files",
    "category": "files",
    "alsoIn": [],
    "impl": "zip-tool",
    "preset": {
      "tab": "extract"
    },
    "accepts": [
      "zip"
    ],
    "multiple": true,
    "featured": true,
    "action": true,
    "priority": 100,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "zip",
      "unzip",
      "extract",
      "archive",
      "open zip"
    ],
    "isNew": false
  },
  {
    "id": "zip-create",
    "name": "ZIP Creator",
    "description": "Bundle files and folders into a ZIP",
    "category": "files",
    "alsoIn": [],
    "impl": "zip-tool",
    "preset": {
      "tab": "create"
    },
    "accepts": [
      "any"
    ],
    "multiple": true,
    "featured": false,
    "action": true,
    "priority": 50,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "zip",
      "compress",
      "archive",
      "bundle",
      "create zip",
      "download as zip"
    ],
    "isNew": false
  },
  {
    "id": "file-type-detector",
    "name": "File Type Detector",
    "description": "Identify a file by its contents, not its name",
    "category": "files",
    "alsoIn": [],
    "impl": "file-inspector",
    "preset": {
      "focus": "type"
    },
    "accepts": [
      "any"
    ],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": 30,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "file type",
      "what is this file",
      "magic bytes",
      "signature",
      "extension mismatch",
      "mime inspector"
    ],
    "isNew": false
  },
  {
    "id": "file-size-analyzer",
    "name": "File Size Analyzer",
    "description": "See what takes up space in a folder",
    "category": "files",
    "alsoIn": [],
    "impl": "file-size-analyzer",
    "preset": null,
    "accepts": [
      "any"
    ],
    "multiple": true,
    "featured": false,
    "action": true,
    "priority": 25,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "file size",
      "disk usage",
      "folder size",
      "largest files",
      "space",
      "breakdown"
    ],
    "isNew": false
  },
  {
    "id": "batch-rename",
    "name": "Batch Rename",
    "description": "Rename many files with patterns, then download as ZIP",
    "category": "files",
    "alsoIn": [],
    "impl": "batch-rename",
    "preset": null,
    "accepts": [
      "any"
    ],
    "multiple": true,
    "featured": false,
    "action": true,
    "priority": 24,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "rename",
      "batch rename",
      "bulk rename",
      "numbering",
      "pattern",
      "find replace filenames"
    ],
    "isNew": false
  },
  {
    "id": "duplicate-files",
    "name": "Duplicate File Finder",
    "description": "Find identical files by content hash",
    "category": "files",
    "alsoIn": [],
    "impl": "duplicate-files",
    "preset": null,
    "accepts": [
      "any"
    ],
    "multiple": true,
    "featured": false,
    "action": true,
    "priority": 23,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "duplicate files",
      "identical",
      "same file",
      "dedupe",
      "hash",
      "cleanup"
    ],
    "isNew": false
  },
  {
    "id": "file-compare",
    "name": "File Compare",
    "description": "Check whether two files are byte-for-byte identical",
    "category": "files",
    "alsoIn": [],
    "impl": "file-compare",
    "preset": null,
    "accepts": [
      "any"
    ],
    "multiple": true,
    "featured": false,
    "action": true,
    "priority": 22,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "compare files",
      "identical",
      "checksum",
      "binary diff",
      "byte"
    ],
    "isNew": false
  },
  {
    "id": "folder-inspector",
    "name": "Folder Overview",
    "description": "Count files by type across a dropped folder",
    "category": "files",
    "alsoIn": [],
    "impl": "file-size-analyzer",
    "preset": {
      "view": "types"
    },
    "accepts": [
      "any"
    ],
    "multiple": true,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "folder",
      "file types",
      "count",
      "overview",
      "directory"
    ],
    "isNew": false
  },
  {
    "id": "zip-browser",
    "name": "Archive Browser",
    "description": "Look inside ZIP files without extracting",
    "category": "files",
    "alsoIn": [],
    "impl": "zip-tool",
    "preset": {
      "tab": "extract"
    },
    "accepts": [
      "zip"
    ],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "browse zip",
      "list contents",
      "preview archive"
    ],
    "isNew": false
  },
  {
    "id": "hex-viewer",
    "name": "Hex Viewer",
    "description": "Raw bytes of any file in hex and ASCII, with search and an inspector",
    "category": "files",
    "alsoIn": [
      "developer"
    ],
    "impl": "hex-viewer",
    "preset": null,
    "accepts": [
      "any"
    ],
    "multiple": false,
    "featured": false,
    "action": true,
    "priority": 8,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "hex viewer",
      "hex editor",
      "hexdump",
      "xxd",
      "binary viewer",
      "bytes",
      "file header",
      "magic bytes"
    ],
    "isNew": false
  }
];

export const TOOL_MAP: Record<string, ToolMetadata> = Object.fromEntries(
  CATEGORY_TOOLS.map((t) => [t.id, t])
);
