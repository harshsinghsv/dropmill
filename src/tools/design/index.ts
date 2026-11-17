import type { CategoryInfo, ToolMetadata } from "@/engines/types";

export const CATEGORY_INFO: CategoryInfo = {
  "id": "design",
  "name": "Design",
  "title": "Design tools",
  "description": "Color, gradients, CSS, SVG and typography.",
  "accent": "pink"
};

export const CATEGORY_TOOLS: ToolMetadata[] = [
  {
    "id": "color-tools",
    "name": "Color Picker",
    "description": "Pick and convert HEX, RGB, HSL, HSV and OKLCH",
    "category": "design",
    "alsoIn": [
      "developer"
    ],
    "impl": "color-tools",
    "preset": null,
    "accepts": [],
    "multiple": false,
    "featured": true,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "color",
      "picker",
      "hex",
      "rgb",
      "hsl",
      "hsv",
      "converter",
      "color converter"
    ],
    "isNew": false
  },
  {
    "id": "palette-generator",
    "name": "Palette Generator",
    "description": "Harmonies, shades, tints and full scales",
    "category": "design",
    "alsoIn": [],
    "impl": "color-tools",
    "preset": {
      "tab": "harmony"
    },
    "accepts": [],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "palette",
      "complementary",
      "analogous",
      "triadic",
      "shades",
      "tints",
      "scheme"
    ],
    "isNew": false
  },
  {
    "id": "gradient-generator",
    "name": "Gradient Generator",
    "description": "Linear, radial and conic CSS gradients",
    "category": "design",
    "alsoIn": [],
    "impl": "gradient-generator",
    "preset": null,
    "accepts": [],
    "multiple": false,
    "featured": true,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "gradient",
      "css gradient",
      "linear",
      "radial",
      "conic",
      "background"
    ],
    "isNew": false
  },
  {
    "id": "css-shadow",
    "name": "Shadow Generator",
    "description": "Layered CSS box-shadows with live preview",
    "category": "design",
    "alsoIn": [],
    "impl": "css-shadow",
    "preset": {
      "tab": "shadow"
    },
    "accepts": [],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "shadow",
      "box-shadow",
      "css",
      "elevation",
      "drop shadow"
    ],
    "isNew": false
  },
  {
    "id": "border-radius",
    "name": "Border Radius",
    "description": "Per-corner border-radius CSS",
    "category": "design",
    "alsoIn": [],
    "impl": "css-shadow",
    "preset": {
      "tab": "radius"
    },
    "accepts": [],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "border radius",
      "rounded corners",
      "css",
      "blob"
    ],
    "isNew": false
  },
  {
    "id": "contrast-checker",
    "name": "Contrast Checker",
    "description": "WCAG 2 contrast ratio for text and UI",
    "category": "design",
    "alsoIn": [
      "developer"
    ],
    "impl": "contrast-checker",
    "preset": null,
    "accepts": [],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "contrast",
      "wcag",
      "accessibility",
      "a11y",
      "aa",
      "aaa",
      "wcag checker"
    ],
    "isNew": false
  },
  {
    "id": "type-scale",
    "name": "Type Scale",
    "description": "Modular typographic scale as CSS",
    "category": "design",
    "alsoIn": [],
    "impl": "type-scale",
    "preset": null,
    "accepts": [],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "typography",
      "type scale",
      "font size",
      "modular scale",
      "css",
      "rem"
    ],
    "isNew": false
  },
  {
    "id": "font-pairing",
    "name": "Font Pairing",
    "description": "Try heading and body font combinations",
    "category": "design",
    "alsoIn": [],
    "impl": "font-pairing",
    "preset": null,
    "accepts": [],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "font pairing",
      "typography",
      "heading font",
      "body font",
      "specimen",
      "playground"
    ],
    "isNew": false
  },
  {
    "id": "font-inspector",
    "name": "Font Preview",
    "description": "Preview local font files and type specimens",
    "category": "design",
    "alsoIn": [],
    "impl": "font-inspector",
    "preset": null,
    "accepts": [
      "font"
    ],
    "multiple": false,
    "featured": false,
    "action": true,
    "priority": 100,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "font",
      "ttf",
      "otf",
      "woff",
      "preview",
      "specimen"
    ],
    "isNew": false
  },
  {
    "id": "svg-tools",
    "name": "SVG Viewer",
    "description": "Preview and inspect SVG safely",
    "category": "design",
    "alsoIn": [],
    "impl": "svg-tools",
    "preset": null,
    "accepts": [
      "svg"
    ],
    "multiple": false,
    "featured": true,
    "action": true,
    "priority": 100,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "svg",
      "viewer",
      "vector",
      "icon",
      "preview"
    ],
    "isNew": false
  },
  {
    "id": "svg-optimizer",
    "name": "SVG Optimizer",
    "description": "Minify SVG and strip editor metadata",
    "category": "design",
    "alsoIn": [],
    "impl": "svg-tools",
    "preset": {
      "view": "code"
    },
    "accepts": [
      "svg"
    ],
    "multiple": false,
    "featured": false,
    "action": true,
    "priority": 90,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "svg optimize",
      "minify svg",
      "svgo",
      "smaller"
    ],
    "isNew": false
  },
  {
    "id": "svg-to-png",
    "name": "SVG to PNG",
    "description": "Rasterize SVG at any size",
    "category": "design",
    "alsoIn": [
      "images"
    ],
    "impl": "svg-tools",
    "preset": {
      "focus": "export"
    },
    "accepts": [
      "svg"
    ],
    "multiple": false,
    "featured": false,
    "action": true,
    "priority": 85,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "svg to png",
      "rasterize",
      "export png",
      "icon png"
    ],
    "isNew": false
  },
  {
    "id": "svg-inspector",
    "name": "SVG Inspector",
    "description": "viewBox, dimensions, elements and safety report",
    "category": "design",
    "alsoIn": [],
    "impl": "svg-tools",
    "preset": {
      "focus": "inspect"
    },
    "accepts": [
      "svg"
    ],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "svg inspector",
      "viewbox",
      "elements",
      "dimensions",
      "sanitize"
    ],
    "isNew": false
  },
  {
    "id": "spacing-calculator",
    "name": "Spacing Calculator",
    "description": "px ⇄ rem and spacing scales as CSS tokens",
    "category": "design",
    "alsoIn": [],
    "impl": "spacing-calculator",
    "preset": null,
    "accepts": [],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "spacing",
      "px to rem",
      "rem to px",
      "scale",
      "design tokens",
      "4pt grid",
      "8pt grid"
    ],
    "isNew": false
  },
  {
    "id": "text-shadow-generator",
    "name": "Text Shadow Generator",
    "description": "Layered, 3D and neo-brutal text shadows",
    "category": "design",
    "alsoIn": [],
    "impl": "css-generator",
    "preset": {
      "generator": "text-shadow"
    },
    "accepts": [],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [
      "css-shadow",
      "gradient-generator",
      "border-radius"
    ],
    "keywords": [
      "text shadow",
      "css text shadow",
      "3d text",
      "long shadow"
    ],
    "isNew": false
  },
  {
    "id": "glassmorphism-generator",
    "name": "Glassmorphism Generator",
    "description": "Frosted-glass cards with backdrop blur",
    "category": "design",
    "alsoIn": [],
    "impl": "css-generator",
    "preset": {
      "generator": "glassmorphism"
    },
    "accepts": [],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [
      "css-shadow",
      "gradient-generator",
      "border-radius"
    ],
    "keywords": [
      "glassmorphism",
      "glass",
      "frosted",
      "backdrop filter",
      "blur card"
    ],
    "isNew": false
  },
  {
    "id": "neumorphism-generator",
    "name": "Neumorphism Generator",
    "description": "Soft UI surfaces: flat, concave, convex, pressed",
    "category": "design",
    "alsoIn": [],
    "impl": "css-generator",
    "preset": {
      "generator": "neumorphism"
    },
    "accepts": [],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [
      "css-shadow",
      "gradient-generator",
      "border-radius"
    ],
    "keywords": [
      "neumorphism",
      "soft ui",
      "neumorphic",
      "inset shadow"
    ],
    "isNew": false
  },
  {
    "id": "neo-brutalism-generator",
    "name": "Neo-Brutalism Generator",
    "description": "Thick borders, hard shadows and tactile states",
    "category": "design",
    "alsoIn": [],
    "impl": "css-generator",
    "preset": {
      "generator": "neo-brutalism"
    },
    "accepts": [],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [
      "css-shadow",
      "gradient-generator",
      "border-radius"
    ],
    "keywords": [
      "neo brutalism",
      "brutalist",
      "hard shadow",
      "offset shadow",
      "border"
    ],
    "isNew": false
  },
  {
    "id": "css-button-generator",
    "name": "CSS Button Generator",
    "description": "Solid, outline, soft and neo-brutal buttons with hover states",
    "category": "design",
    "alsoIn": [],
    "impl": "css-generator",
    "preset": {
      "generator": "button"
    },
    "accepts": [],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [
      "css-shadow",
      "gradient-generator",
      "border-radius"
    ],
    "keywords": [
      "css button",
      "button generator",
      "button style",
      "hover"
    ],
    "isNew": false
  },
  {
    "id": "css-blob-generator",
    "name": "CSS Blob Generator",
    "description": "Organic blob shapes with pure border-radius",
    "category": "design",
    "alsoIn": [],
    "impl": "css-generator",
    "preset": {
      "generator": "blob"
    },
    "accepts": [],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [
      "css-shadow",
      "gradient-generator",
      "border-radius"
    ],
    "keywords": [
      "blob",
      "organic shape",
      "css blob",
      "fancy border radius"
    ],
    "isNew": false
  },
  {
    "id": "css-noise-generator",
    "name": "CSS Noise Generator",
    "description": "Grain texture as a tiny inline SVG",
    "category": "design",
    "alsoIn": [],
    "impl": "css-generator",
    "preset": {
      "generator": "noise"
    },
    "accepts": [],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [
      "css-shadow",
      "gradient-generator",
      "border-radius"
    ],
    "keywords": [
      "noise",
      "grain",
      "texture",
      "css noise",
      "film grain"
    ],
    "isNew": false
  },
  {
    "id": "clamp-generator",
    "name": "CSS clamp() Generator",
    "description": "Fluid font sizes and spacing between two viewport widths",
    "category": "design",
    "alsoIn": [
      "developer"
    ],
    "impl": "clamp-generator",
    "preset": null,
    "accepts": [],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [
      "type-scale",
      "spacing-calculator",
      "px-to-rem"
    ],
    "keywords": [
      "clamp",
      "fluid typography",
      "responsive font",
      "vw",
      "fluid type",
      "css clamp"
    ],
    "isNew": false
  },
  {
    "id": "responsive-font-calculator",
    "name": "Responsive Font Calculator",
    "description": "Font size that scales with the viewport, as clamp()",
    "category": "design",
    "alsoIn": [],
    "impl": "clamp-generator",
    "preset": null,
    "accepts": [],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "responsive font",
      "font size",
      "viewport",
      "scale"
    ],
    "isNew": false
  },
  {
    "id": "color-blindness-simulator",
    "name": "Color Blindness Simulator",
    "description": "See images and palettes as people with color vision deficiencies do",
    "category": "design",
    "alsoIn": [
      "images"
    ],
    "impl": "color-blindness-simulator",
    "preset": null,
    "accepts": [
      "image"
    ],
    "multiple": false,
    "featured": false,
    "action": true,
    "priority": 15,
    "multiPriority": null,
    "hint": null,
    "related": [
      "contrast-checker",
      "contrast-checker",
      "color-tools"
    ],
    "keywords": [
      "color blindness",
      "colorblind",
      "deuteranopia",
      "protanopia",
      "tritanopia",
      "achromatopsia",
      "accessibility",
      "cvd"
    ],
    "isNew": false
  },
  {
    "id": "background-generator",
    "name": "Background Generator",
    "description": "Wallpapers: mesh, gradients, noise and patterns at any size",
    "category": "design",
    "alsoIn": [
      "images"
    ],
    "impl": "pattern-generator",
    "preset": {
      "kind": "mesh"
    },
    "accepts": [],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "background",
      "wallpaper",
      "mesh gradient",
      "generator",
      "desktop background"
    ],
    "isNew": false
  },
  {
    "id": "mesh-gradient-generator",
    "name": "Mesh Gradient Generator",
    "description": "Soft, blended multi-color gradients",
    "category": "design",
    "alsoIn": [
      "images"
    ],
    "impl": "pattern-generator",
    "preset": {
      "kind": "mesh"
    },
    "accepts": [],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "mesh gradient",
      "aurora",
      "blurred gradient",
      "gradient background"
    ],
    "isNew": false
  },
  {
    "id": "pattern-generator",
    "name": "Pattern Generator",
    "description": "Dots, grids, stripes, waves, checks and geometric patterns",
    "category": "design",
    "alsoIn": [
      "images"
    ],
    "impl": "pattern-generator",
    "preset": {
      "kind": "dots"
    },
    "accepts": [],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "pattern",
      "seamless",
      "dots",
      "grid",
      "stripes",
      "geometric",
      "css pattern"
    ],
    "isNew": false
  },
  {
    "id": "noise-texture-generator",
    "name": "Noise Texture Generator",
    "description": "Grainy textures as PNG",
    "category": "design",
    "alsoIn": [
      "images"
    ],
    "impl": "pattern-generator",
    "preset": {
      "kind": "noise"
    },
    "accepts": [],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "noise texture",
      "grain",
      "texture png"
    ],
    "isNew": false
  },
  {
    "id": "css-pattern-generator",
    "name": "CSS Pattern Generator",
    "description": "Patterns you can copy as pure CSS backgrounds",
    "category": "design",
    "alsoIn": [
      "images"
    ],
    "impl": "pattern-generator",
    "preset": {
      "kind": "stripes"
    },
    "accepts": [],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "css pattern",
      "css background",
      "repeating gradient",
      "stripes css"
    ],
    "isNew": false
  },
  {
    "id": "px-to-rem",
    "name": "px ⇄ rem / em Converter",
    "description": "Pixels to rem and em (and back) for any root size",
    "category": "design",
    "alsoIn": [
      "developer",
      "utilities"
    ],
    "impl": "formula-calculator",
    "preset": {
      "formula": "px-rem"
    },
    "accepts": [],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "px to rem",
      "rem to px",
      "px to em",
      "css units"
    ],
    "isNew": false
  },
  {
    "id": "viewport-calculator",
    "name": "Viewport Unit Calculator",
    "description": "vw, vh, vmin and vmax to pixels",
    "category": "design",
    "alsoIn": [
      "developer",
      "utilities"
    ],
    "impl": "formula-calculator",
    "preset": {
      "formula": "viewport"
    },
    "accepts": [],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "vw to px",
      "vh",
      "viewport units",
      "vw calculator"
    ],
    "isNew": false
  },
  {
    "id": "grid-calculator",
    "name": "8px Grid Calculator",
    "description": "Snap sizes to an 8-point (or any) grid",
    "category": "design",
    "alsoIn": [
      "developer",
      "utilities"
    ],
    "impl": "formula-calculator",
    "preset": {
      "formula": "grid-8"
    },
    "accepts": [],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "8px grid",
      "8pt grid",
      "spacing grid",
      "baseline grid"
    ],
    "isNew": false
  },
  {
    "id": "golden-ratio",
    "name": "Golden Ratio Calculator",
    "description": "Split a size by φ and build a golden type scale",
    "category": "design",
    "alsoIn": [
      "developer",
      "utilities"
    ],
    "impl": "formula-calculator",
    "preset": {
      "formula": "golden-ratio"
    },
    "accepts": [],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "golden ratio",
      "phi",
      "1.618",
      "proportion"
    ],
    "isNew": false
  },
  {
    "id": "tailwind-palette-generator",
    "name": "Tailwind & OKLCH Color Scale",
    "description": "Generate harmonious 50–950 Tailwind CSS v4 @theme shade tokens from any brand hex",
    "category": "design",
    "alsoIn": [
      "developer"
    ],
    "impl": "tailwind-palette-generator",
    "preset": null,
    "accepts": [],
    "multiple": false,
    "featured": true,
    "action": true,
    "priority": 98,
    "multiPriority": null,
    "hint": "Click any swatch to copy hex or copy full @theme CSS block",
    "related": [
      "contrast-checker",
      "mesh-gradient-generator"
    ],
    "keywords": [
      "tailwind",
      "palette",
      "theme",
      "colors",
      "50-950",
      "css",
      "tokens",
      "design system"
    ],
    "isNew": true
  }
];

export const TOOL_MAP: Record<string, ToolMetadata> = Object.fromEntries(
  CATEGORY_TOOLS.map((t) => [t.id, t])
);
