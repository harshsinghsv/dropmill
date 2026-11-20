import type { CategoryInfo, ToolMetadata } from "@/engines/types";

export const CATEGORY_INFO: CategoryInfo = {
  "id": "diagrams",
  "name": "Diagrams",
  "title": "Diagrams & whiteboards",
  "description": "Create Mermaid flowcharts, ER schema diagrams, and freehand architectural sketches locally.",
  "accent": "teal"
};

export const CATEGORY_TOOLS: ToolMetadata[] = [
  {
    "id": "mermaid-studio",
    "name": "Mermaid Diagram & Flowchart Studio",
    "description": "Write Mermaid syntax for flowcharts, sequence diagrams, and state machines with live SVG export",
    "category": "diagrams",
    "alsoIn": [
      "developer",
      "design"
    ],
    "impl": "mermaid-studio",
    "preset": null,
    "accepts": [
      "text",
      "markdown"
    ],
    "multiple": false,
    "featured": true,
    "action": true,
    "priority": 100,
    "multiPriority": null,
    "hint": "Supports flowcharts, sequenceDiagram, stateDiagram-v2, and gantt",
    "related": [
      "er-diagram-gen",
      "svg-optimizer"
    ],
    "keywords": [
      "mermaid",
      "diagram",
      "flowchart",
      "sequence",
      "svg",
      "architecture"
    ],
    "isNew": true
  },
  {
    "id": "whiteboard-sketchpad",
    "name": "Whiteboard",
    "description": "Draw, erase, add shapes and labels, then save your board as a PNG.",
    "category": "diagrams",
    "alsoIn": [
      "design",
      "images"
    ],
    "impl": "whiteboard-sketchpad",
    "preset": null,
    "accepts": [],
    "multiple": false,
    "featured": true,
    "action": true,
    "priority": 95,
    "multiPriority": null,
    "hint": "Pen, eraser, shapes, text and undo",
    "related": [
      "mermaid-studio",
      "photo-editor"
    ],
    "keywords": [
      "whiteboard",
      "draw",
      "sketch",
      "wireframe",
      "canvas",
      "annotations"
    ],
    "isNew": true
  },
  {
    "id": "er-diagram-gen",
    "name": "Database ER Diagram Builder",
    "description": "Visualize database tables, relations, and foreign keys cleanly as vector ER diagrams",
    "category": "diagrams",
    "alsoIn": [
      "data",
      "developer"
    ],
    "impl": "er-diagram-gen",
    "preset": null,
    "accepts": [
      "sql",
      "text"
    ],
    "multiple": false,
    "featured": true,
    "action": true,
    "priority": 90,
    "multiPriority": null,
    "hint": "Live Mermaid ER diagram syntax + SVG export",
    "related": [
      "sql-formatter",
      "mermaid-studio"
    ],
    "keywords": [
      "er",
      "erd",
      "database",
      "schema",
      "sql",
      "diagram",
      "tables"
    ],
    "isNew": true
  }
];

export const TOOL_MAP: Record<string, ToolMetadata> = Object.fromEntries(
  CATEGORY_TOOLS.map((t) => [t.id, t])
);
