import type { CategoryInfo, ToolMetadata } from "@/engines/types";

export const CATEGORY_INFO: CategoryInfo = {
  "id": "images",
  "name": "Images",
  "title": "Image tools",
  "description": "Edit, convert, optimize and transform images locally.",
  "accent": "blue"
};

export const CATEGORY_TOOLS: ToolMetadata[] = [
  {
    "id": "photo-editor",
    "name": "Photo Editor",
    "description": "Crop, adjust, filter, annotate and layer photos",
    "category": "images",
    "alsoIn": [],
    "impl": "photo-editor",
    "preset": null,
    "accepts": [
      "image"
    ],
    "multiple": false,
    "featured": true,
    "action": true,
    "priority": 100,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "image",
      "edit",
      "crop",
      "rotate",
      "filter",
      "adjust",
      "brightness",
      "layers",
      "text",
      "draw",
      "photo",
      "editor"
    ],
    "isNew": false
  },
  {
    "id": "screenshot-studio",
    "name": "Screenshot Studio",
    "description": "Frame screenshots with backgrounds, shadows and annotations",
    "category": "images",
    "alsoIn": [],
    "impl": "screenshot-studio",
    "preset": null,
    "accepts": [
      "image"
    ],
    "multiple": false,
    "featured": true,
    "action": true,
    "priority": 70,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "screenshot",
      "mockup",
      "browser frame",
      "background",
      "shadow",
      "annotate",
      "device"
    ],
    "isNew": false
  },
  {
    "id": "image-compress",
    "name": "Image Compressor",
    "description": "Make images smaller with a live quality preview",
    "category": "images",
    "alsoIn": [],
    "impl": "image-compress",
    "preset": null,
    "accepts": [
      "image"
    ],
    "multiple": false,
    "featured": true,
    "action": true,
    "priority": 90,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "compress",
      "optimize",
      "reduce",
      "smaller",
      "quality",
      "jpeg",
      "webp",
      "file size"
    ],
    "isNew": false
  },
  {
    "id": "image-convert",
    "name": "Image Converter",
    "description": "Convert between PNG, JPEG, WebP and AVIF",
    "category": "images",
    "alsoIn": [],
    "impl": "image-convert",
    "preset": null,
    "accepts": [
      "image",
      "svg"
    ],
    "multiple": true,
    "featured": false,
    "action": true,
    "priority": 80,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "convert",
      "png",
      "jpg",
      "jpeg",
      "webp",
      "avif",
      "format",
      "heic",
      "svg to png"
    ],
    "isNew": false
  },
  {
    "id": "image-resize",
    "name": "Image Resizer",
    "description": "Resize by pixels or percentage with aspect lock",
    "category": "images",
    "alsoIn": [],
    "impl": "image-resize",
    "preset": null,
    "accepts": [
      "image"
    ],
    "multiple": false,
    "featured": false,
    "action": true,
    "priority": 85,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "resize",
      "scale",
      "dimensions",
      "width",
      "height",
      "shrink",
      "enlarge"
    ],
    "isNew": false
  },
  {
    "id": "image-crop",
    "name": "Image Cropper",
    "description": "Crop to any aspect ratio, then export",
    "category": "images",
    "alsoIn": [],
    "impl": "photo-editor",
    "preset": {
      "mode": "crop"
    },
    "accepts": [
      "image"
    ],
    "multiple": false,
    "featured": false,
    "action": true,
    "priority": 84,
    "multiPriority": null,
    "hint": "Drag the handles to crop, or choose an aspect ratio. Export when done.",
    "related": [],
    "keywords": [
      "crop",
      "trim",
      "cut",
      "aspect ratio",
      "square",
      "instagram"
    ],
    "isNew": false
  },
  {
    "id": "image-rotate",
    "name": "Image Rotator",
    "description": "Rotate, flip and straighten images",
    "category": "images",
    "alsoIn": [],
    "impl": "photo-editor",
    "preset": {
      "mode": "crop"
    },
    "accepts": [
      "image"
    ],
    "multiple": false,
    "featured": false,
    "action": true,
    "priority": 60,
    "multiPriority": null,
    "hint": "Use Rotate, Flip and Straighten in the panel, then export.",
    "related": [],
    "keywords": [
      "rotate",
      "flip",
      "mirror",
      "straighten",
      "turn",
      "90 degrees"
    ],
    "isNew": false
  },
  {
    "id": "image-metadata",
    "name": "Image Metadata",
    "description": "Inspect EXIF, camera, GPS and dimensions",
    "category": "images",
    "alsoIn": [
      "security"
    ],
    "impl": "image-metadata",
    "preset": null,
    "accepts": [
      "image"
    ],
    "multiple": false,
    "featured": false,
    "action": true,
    "priority": 65,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "exif",
      "metadata",
      "gps",
      "location",
      "camera",
      "iptc",
      "xmp",
      "inspect",
      "dimensions"
    ],
    "isNew": false
  },
  {
    "id": "remove-metadata",
    "name": "Remove Metadata",
    "description": "Strip EXIF and GPS data without re-encoding",
    "category": "images",
    "alsoIn": [
      "security"
    ],
    "impl": "image-metadata",
    "preset": {
      "strip": true
    },
    "accepts": [
      "image"
    ],
    "multiple": true,
    "featured": false,
    "action": true,
    "priority": 64,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "remove exif",
      "strip metadata",
      "gps",
      "privacy",
      "location",
      "clean"
    ],
    "isNew": false
  },
  {
    "id": "image-optimizer",
    "name": "Image Optimizer",
    "description": "One-click WebP optimization for the web",
    "category": "images",
    "alsoIn": [],
    "impl": "image-compress",
    "preset": {
      "format": "image/webp",
      "quality": 80,
      "maxSide": 2560
    },
    "accepts": [
      "image"
    ],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": 40,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "optimize",
      "web",
      "webp",
      "performance",
      "lighthouse",
      "smaller"
    ],
    "isNew": false
  },
  {
    "id": "batch-resize",
    "name": "Batch Resize",
    "description": "Resize dozens of images at once",
    "category": "images",
    "alsoIn": [],
    "impl": "batch-images",
    "preset": {
      "op": "resize"
    },
    "accepts": [
      "image"
    ],
    "multiple": true,
    "featured": false,
    "action": false,
    "priority": 55,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "batch resize",
      "bulk resize",
      "many images",
      "thumbnails"
    ],
    "isNew": false
  },
  {
    "id": "batch-convert",
    "name": "Batch Converter",
    "description": "Convert many images to one format",
    "category": "images",
    "alsoIn": [],
    "impl": "batch-images",
    "preset": {
      "op": "convert"
    },
    "accepts": [
      "image"
    ],
    "multiple": true,
    "featured": false,
    "action": false,
    "priority": 54,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "batch convert",
      "bulk convert",
      "png to jpg",
      "to webp"
    ],
    "isNew": false
  },
  {
    "id": "batch-compress",
    "name": "Batch Compressor",
    "description": "Compress a whole folder of images",
    "category": "images",
    "alsoIn": [],
    "impl": "batch-images",
    "preset": {
      "op": "compress"
    },
    "accepts": [
      "image"
    ],
    "multiple": true,
    "featured": false,
    "action": false,
    "priority": 53,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "batch compress",
      "bulk compress",
      "optimize folder"
    ],
    "isNew": false
  },
  {
    "id": "image-redact",
    "name": "Blur & Redact",
    "description": "Hide faces, names and numbers before sharing",
    "category": "images",
    "alsoIn": [
      "security"
    ],
    "impl": "image-redact",
    "preset": null,
    "accepts": [
      "image"
    ],
    "multiple": false,
    "featured": false,
    "action": true,
    "priority": 62,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "blur",
      "redact",
      "censor",
      "hide",
      "black out",
      "privacy",
      "sensitive"
    ],
    "isNew": false
  },
  {
    "id": "image-pixelate",
    "name": "Pixelate",
    "description": "Pixelate selected areas of an image",
    "category": "images",
    "alsoIn": [],
    "impl": "image-redact",
    "preset": {
      "tool": "pixelate"
    },
    "accepts": [
      "image"
    ],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": 50,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "pixelate",
      "mosaic",
      "censor",
      "hide"
    ],
    "isNew": false
  },
  {
    "id": "image-split",
    "name": "Image Splitter",
    "description": "Cut an image into a grid of tiles",
    "category": "images",
    "alsoIn": [],
    "impl": "image-split",
    "preset": null,
    "accepts": [
      "image"
    ],
    "multiple": false,
    "featured": false,
    "action": true,
    "priority": 30,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "split",
      "slice",
      "grid",
      "tiles",
      "carousel",
      "instagram grid"
    ],
    "isNew": false
  },
  {
    "id": "image-combine",
    "name": "Image Combiner",
    "description": "Join images side by side or stacked",
    "category": "images",
    "alsoIn": [],
    "impl": "image-combine",
    "preset": null,
    "accepts": [
      "image"
    ],
    "multiple": true,
    "featured": false,
    "action": true,
    "priority": 35,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "combine",
      "merge images",
      "stitch",
      "join",
      "side by side",
      "collage"
    ],
    "isNew": false
  },
  {
    "id": "contact-sheet",
    "name": "Contact Sheet",
    "description": "Lay out many images in a captioned grid",
    "category": "images",
    "alsoIn": [
      "files"
    ],
    "impl": "contact-sheet",
    "preset": null,
    "accepts": [
      "image"
    ],
    "multiple": true,
    "featured": false,
    "action": true,
    "priority": 34,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "contact sheet",
      "grid",
      "thumbnails",
      "overview",
      "proof sheet",
      "collage"
    ],
    "isNew": false
  },
  {
    "id": "color-extractor",
    "name": "Color Extractor",
    "description": "Pull the dominant colors out of an image",
    "category": "images",
    "alsoIn": [
      "design"
    ],
    "impl": "color-extractor",
    "preset": null,
    "accepts": [
      "image"
    ],
    "multiple": false,
    "featured": false,
    "action": true,
    "priority": 40,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "color",
      "extract",
      "dominant",
      "palette",
      "eyedropper",
      "swatches"
    ],
    "isNew": false
  },
  {
    "id": "image-palette",
    "name": "Palette from Image",
    "description": "Turn a photo into a CSS-ready palette",
    "category": "images",
    "alsoIn": [
      "design"
    ],
    "impl": "color-extractor",
    "preset": {
      "count": 6
    },
    "accepts": [
      "image"
    ],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": 30,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "palette generator",
      "image palette",
      "theme from image",
      "colors"
    ],
    "isNew": false
  },
  {
    "id": "image-dimensions",
    "name": "Image Dimensions",
    "description": "Width, height, aspect ratio and megapixels",
    "category": "images",
    "alsoIn": [],
    "impl": "image-metadata",
    "preset": {
      "focus": "dimensions"
    },
    "accepts": [
      "image"
    ],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": 20,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "dimensions",
      "size",
      "resolution",
      "aspect ratio",
      "megapixels",
      "width height"
    ],
    "isNew": false
  },
  {
    "id": "image-compare",
    "name": "Image Compare",
    "description": "Compare two images with a slider or difference view",
    "category": "images",
    "alsoIn": [],
    "impl": "image-compare",
    "preset": null,
    "accepts": [
      "image"
    ],
    "multiple": true,
    "featured": false,
    "action": true,
    "priority": 30,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "compare",
      "diff",
      "before after",
      "difference",
      "slider",
      "visual regression"
    ],
    "isNew": false
  },
  {
    "id": "image-watermark",
    "name": "Image Watermark",
    "description": "Stamp text across one or many images",
    "category": "images",
    "alsoIn": [],
    "impl": "image-watermark",
    "preset": null,
    "accepts": [
      "image"
    ],
    "multiple": true,
    "featured": false,
    "action": true,
    "priority": 32,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "watermark",
      "stamp",
      "copyright",
      "brand",
      "logo",
      "protect"
    ],
    "isNew": false
  },
  {
    "id": "image-filters",
    "name": "Image Filters",
    "description": "Apply film looks like Noir, Warm and Matte",
    "category": "images",
    "alsoIn": [],
    "impl": "photo-editor",
    "preset": {
      "mode": "filters"
    },
    "accepts": [
      "image"
    ],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": 45,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "filter",
      "effects",
      "noir",
      "vintage",
      "black and white",
      "sepia",
      "look"
    ],
    "isNew": false
  },
  {
    "id": "image-effects",
    "name": "Image Effects",
    "description": "21 effects: duotone, halftone, sketch, emboss, edges, posterize and more",
    "category": "images",
    "alsoIn": [],
    "impl": "image-effects",
    "preset": null,
    "accepts": [
      "image"
    ],
    "multiple": false,
    "featured": false,
    "action": true,
    "priority": 40,
    "multiPriority": null,
    "hint": null,
    "related": [
      "photo-editor",
      "image-filters",
      "image-watermark"
    ],
    "keywords": [
      "effects",
      "filters",
      "photo effects",
      "artistic",
      "stylize"
    ],
    "isNew": false
  },
  {
    "id": "grayscale-image",
    "name": "Grayscale Image",
    "description": "Convert a photo to black and white",
    "category": "images",
    "alsoIn": [],
    "impl": "image-effects",
    "preset": {
      "effect": "grayscale"
    },
    "accepts": [
      "image"
    ],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [
      "image-effects",
      "photo-editor",
      "image-filters"
    ],
    "keywords": [
      "grayscale",
      "black and white",
      "monochrome",
      "b&w"
    ],
    "isNew": false
  },
  {
    "id": "sepia-filter",
    "name": "Sepia Filter",
    "description": "Warm vintage brown tones",
    "category": "images",
    "alsoIn": [],
    "impl": "image-effects",
    "preset": {
      "effect": "sepia"
    },
    "accepts": [
      "image"
    ],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [
      "image-effects",
      "photo-editor",
      "image-filters"
    ],
    "keywords": [
      "sepia",
      "vintage",
      "old photo"
    ],
    "isNew": false
  },
  {
    "id": "invert-image",
    "name": "Invert Colors",
    "description": "Negative of an image",
    "category": "images",
    "alsoIn": [],
    "impl": "image-effects",
    "preset": {
      "effect": "invert"
    },
    "accepts": [
      "image"
    ],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [
      "image-effects",
      "photo-editor",
      "image-filters"
    ],
    "keywords": [
      "invert",
      "negative",
      "invert colors"
    ],
    "isNew": false
  },
  {
    "id": "duotone-generator",
    "name": "Duotone Effect",
    "description": "Map shadows and highlights to two colors",
    "category": "images",
    "alsoIn": [],
    "impl": "image-effects",
    "preset": {
      "effect": "duotone"
    },
    "accepts": [
      "image"
    ],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [
      "image-effects",
      "photo-editor",
      "image-filters"
    ],
    "keywords": [
      "duotone",
      "two tone",
      "spotify style",
      "gradient map"
    ],
    "isNew": false
  },
  {
    "id": "posterize-image",
    "name": "Posterize Image",
    "description": "Reduce to a few color levels",
    "category": "images",
    "alsoIn": [],
    "impl": "image-effects",
    "preset": {
      "effect": "posterize"
    },
    "accepts": [
      "image"
    ],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [
      "image-effects",
      "photo-editor",
      "image-filters"
    ],
    "keywords": [
      "posterize",
      "poster",
      "levels",
      "flat colors"
    ],
    "isNew": false
  },
  {
    "id": "threshold-image",
    "name": "Black & White Threshold",
    "description": "Pure black and white, adjustable cutoff",
    "category": "images",
    "alsoIn": [],
    "impl": "image-effects",
    "preset": {
      "effect": "threshold"
    },
    "accepts": [
      "image"
    ],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [
      "image-effects",
      "photo-editor",
      "image-filters"
    ],
    "keywords": [
      "threshold",
      "binarize",
      "1-bit",
      "stencil",
      "black white"
    ],
    "isNew": false
  },
  {
    "id": "emboss-image",
    "name": "Emboss Effect",
    "description": "Raised relief look",
    "category": "images",
    "alsoIn": [],
    "impl": "image-effects",
    "preset": {
      "effect": "emboss"
    },
    "accepts": [
      "image"
    ],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [
      "image-effects",
      "photo-editor",
      "image-filters"
    ],
    "keywords": [
      "emboss",
      "relief",
      "3d effect"
    ],
    "isNew": false
  },
  {
    "id": "edge-detection",
    "name": "Edge Detection",
    "description": "Sobel edges: outlines of an image",
    "category": "images",
    "alsoIn": [],
    "impl": "image-effects",
    "preset": {
      "effect": "edges"
    },
    "accepts": [
      "image"
    ],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [
      "image-effects",
      "photo-editor",
      "image-filters"
    ],
    "keywords": [
      "edge detection",
      "sobel",
      "outline",
      "edges",
      "line art"
    ],
    "isNew": false
  },
  {
    "id": "photo-to-sketch",
    "name": "Photo to Pencil Sketch",
    "description": "Turn a photo into a pencil drawing",
    "category": "images",
    "alsoIn": [],
    "impl": "image-effects",
    "preset": {
      "effect": "sketch"
    },
    "accepts": [
      "image"
    ],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [
      "image-effects",
      "photo-editor",
      "image-filters"
    ],
    "keywords": [
      "sketch",
      "pencil",
      "drawing",
      "photo to sketch",
      "line drawing"
    ],
    "isNew": false
  },
  {
    "id": "halftone-generator",
    "name": "Halftone Generator",
    "description": "Comic-style dot screens",
    "category": "images",
    "alsoIn": [],
    "impl": "image-effects",
    "preset": {
      "effect": "halftone"
    },
    "accepts": [
      "image"
    ],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [
      "image-effects",
      "photo-editor",
      "image-filters"
    ],
    "keywords": [
      "halftone",
      "dots",
      "comic",
      "pop art",
      "print effect"
    ],
    "isNew": false
  },
  {
    "id": "pixel-art-maker",
    "name": "Pixelate Image",
    "description": "Blocky pixel-art look for the whole image",
    "category": "images",
    "alsoIn": [],
    "impl": "image-effects",
    "preset": {
      "effect": "pixelate"
    },
    "accepts": [
      "image"
    ],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [
      "image-effects",
      "photo-editor",
      "image-filters"
    ],
    "keywords": [
      "pixelate",
      "pixel art",
      "8-bit",
      "mosaic",
      "blocks"
    ],
    "isNew": false
  },
  {
    "id": "colorize-image",
    "name": "Colorize Image",
    "description": "Tint a whole image with one color",
    "category": "images",
    "alsoIn": [],
    "impl": "image-effects",
    "preset": {
      "effect": "colorize"
    },
    "accepts": [
      "image"
    ],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [
      "image-effects",
      "photo-editor",
      "image-filters"
    ],
    "keywords": [
      "colorize",
      "tint",
      "monotone",
      "color overlay"
    ],
    "isNew": false
  },
  {
    "id": "vignette-effect",
    "name": "Vignette",
    "description": "Darken the edges to focus attention",
    "category": "images",
    "alsoIn": [],
    "impl": "image-effects",
    "preset": {
      "effect": "vignette"
    },
    "accepts": [
      "image"
    ],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [
      "image-effects",
      "photo-editor",
      "image-filters"
    ],
    "keywords": [
      "vignette",
      "dark corners",
      "focus"
    ],
    "isNew": false
  },
  {
    "id": "film-grain",
    "name": "Film Grain",
    "description": "Add analog grain and noise",
    "category": "images",
    "alsoIn": [],
    "impl": "image-effects",
    "preset": {
      "effect": "grain"
    },
    "accepts": [
      "image"
    ],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [
      "image-effects",
      "photo-editor",
      "image-filters"
    ],
    "keywords": [
      "grain",
      "noise",
      "film",
      "analog"
    ],
    "isNew": false
  },
  {
    "id": "blur-image",
    "name": "Blur Image",
    "description": "Blur a whole image (for backgrounds)",
    "category": "images",
    "alsoIn": [],
    "impl": "image-effects",
    "preset": {
      "effect": "blur"
    },
    "accepts": [
      "image"
    ],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [
      "image-effects",
      "photo-editor",
      "image-filters"
    ],
    "keywords": [
      "blur",
      "gaussian blur",
      "soft",
      "background blur"
    ],
    "isNew": false
  },
  {
    "id": "sharpen-image",
    "name": "Sharpen Image",
    "description": "Crisper detail",
    "category": "images",
    "alsoIn": [],
    "impl": "image-effects",
    "preset": {
      "effect": "sharpen"
    },
    "accepts": [
      "image"
    ],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [
      "image-effects",
      "photo-editor",
      "image-filters"
    ],
    "keywords": [
      "sharpen",
      "crisp",
      "detail",
      "unsharp"
    ],
    "isNew": false
  },
  {
    "id": "gamma-correction",
    "name": "Gamma Correction",
    "description": "Brighten or darken midtones",
    "category": "images",
    "alsoIn": [],
    "impl": "image-effects",
    "preset": {
      "effect": "gamma"
    },
    "accepts": [
      "image"
    ],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [
      "image-effects",
      "photo-editor",
      "image-filters"
    ],
    "keywords": [
      "gamma",
      "midtones",
      "levels"
    ],
    "isNew": false
  },
  {
    "id": "hue-shift",
    "name": "Hue Shift",
    "description": "Rotate every color around the color wheel",
    "category": "images",
    "alsoIn": [],
    "impl": "image-effects",
    "preset": {
      "effect": "hue-saturation"
    },
    "accepts": [
      "image"
    ],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [
      "image-effects",
      "photo-editor",
      "image-filters"
    ],
    "keywords": [
      "hue",
      "hue shift",
      "recolor",
      "color change"
    ],
    "isNew": false
  },
  {
    "id": "solarize-image",
    "name": "Solarize",
    "description": "Partially inverted, surreal tones",
    "category": "images",
    "alsoIn": [],
    "impl": "image-effects",
    "preset": {
      "effect": "solarize"
    },
    "accepts": [
      "image"
    ],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [
      "image-effects",
      "photo-editor",
      "image-filters"
    ],
    "keywords": [
      "solarize",
      "sabattier",
      "psychedelic"
    ],
    "isNew": false
  },
  {
    "id": "image-color-blindness",
    "name": "Color Blindness Check (Image)",
    "description": "Preview a screenshot or chart under four types of color blindness",
    "category": "images",
    "alsoIn": [],
    "impl": "color-blindness-simulator",
    "preset": null,
    "accepts": [
      "image"
    ],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "color blind",
      "accessibility",
      "chart colors"
    ],
    "isNew": false
  },
  {
    "id": "image-viewer",
    "name": "Image Viewer",
    "description": "Zoom, pan and flip through images with the keyboard",
    "category": "images",
    "alsoIn": [],
    "impl": "image-viewer",
    "preset": null,
    "accepts": [
      "image"
    ],
    "multiple": true,
    "featured": false,
    "action": true,
    "priority": 75,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "image viewer",
      "view image",
      "photo viewer",
      "zoom",
      "preview"
    ],
    "isNew": false
  },
  {
    "id": "image-transform",
    "name": "Rotate, Flip & Crop (Batch)",
    "description": "Rotate, flip, crop to a ratio and frame, one image or hundreds",
    "category": "images",
    "alsoIn": [],
    "impl": "image-transform",
    "preset": {
      "focus": "rotate"
    },
    "accepts": [
      "image"
    ],
    "multiple": true,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": 108,
    "hint": null,
    "related": [
      "batch-images",
      "image-border",
      "image-crop"
    ],
    "keywords": [
      "batch rotate",
      "batch crop",
      "batch flip",
      "bulk rotate",
      "transform images"
    ],
    "isNew": false
  },
  {
    "id": "image-flip",
    "name": "Image Flipper",
    "description": "Mirror an image horizontally or vertically",
    "category": "images",
    "alsoIn": [],
    "impl": "image-transform",
    "preset": {
      "focus": "rotate",
      "flip": "h"
    },
    "accepts": [
      "image"
    ],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "flip image",
      "mirror",
      "flip horizontal",
      "flip vertical"
    ],
    "isNew": false
  },
  {
    "id": "batch-rotate",
    "name": "Batch Rotate",
    "description": "Rotate or flip many images at once",
    "category": "images",
    "alsoIn": [],
    "impl": "image-transform",
    "preset": {
      "focus": "rotate"
    },
    "accepts": [
      "image"
    ],
    "multiple": true,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "batch rotate",
      "rotate all",
      "bulk rotate"
    ],
    "isNew": false
  },
  {
    "id": "batch-crop",
    "name": "Batch Crop to Ratio",
    "description": "Crop many images to 1:1, 4:5, 16:9 and more",
    "category": "images",
    "alsoIn": [],
    "impl": "image-transform",
    "preset": {
      "focus": "crop"
    },
    "accepts": [
      "image"
    ],
    "multiple": true,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "batch crop",
      "crop all",
      "square crop",
      "bulk crop"
    ],
    "isNew": false
  },
  {
    "id": "image-border",
    "name": "Add Border & Frame",
    "description": "Borders, padding, shadows and a background around photos",
    "category": "images",
    "alsoIn": [],
    "impl": "image-transform",
    "preset": {
      "focus": "frame"
    },
    "accepts": [
      "image"
    ],
    "multiple": true,
    "featured": false,
    "action": true,
    "priority": 25,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "border",
      "frame",
      "padding",
      "photo frame",
      "shadow",
      "mat"
    ],
    "isNew": false
  },
  {
    "id": "rounded-corners",
    "name": "Rounded Corners",
    "description": "Round the corners of any image (transparent PNG)",
    "category": "images",
    "alsoIn": [],
    "impl": "image-transform",
    "preset": {
      "focus": "round"
    },
    "accepts": [
      "image"
    ],
    "multiple": true,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "rounded corners",
      "round image",
      "corner radius",
      "app icon"
    ],
    "isNew": false
  },
  {
    "id": "circle-crop",
    "name": "Circle Crop",
    "description": "Crop to a circle, for avatars and profile photos",
    "category": "images",
    "alsoIn": [],
    "impl": "image-transform",
    "preset": {
      "focus": "crop",
      "shape": "circle"
    },
    "accepts": [
      "image"
    ],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "circle crop",
      "round avatar",
      "profile picture",
      "circular image"
    ],
    "isNew": false
  },
  {
    "id": "screenshot-stitch-vertical",
    "name": "Stitch Screenshots (Vertical)",
    "description": "Combine screenshots into one long image",
    "category": "images",
    "alsoIn": [],
    "impl": "image-combine",
    "preset": {
      "direction": "vertical"
    },
    "accepts": [
      "image"
    ],
    "multiple": true,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "stitch",
      "long screenshot",
      "combine screenshots",
      "scrolling screenshot",
      "vertical merge"
    ],
    "isNew": false
  },
  {
    "id": "screenshot-stitch-horizontal",
    "name": "Stitch Images (Side by Side)",
    "description": "Join images left to right",
    "category": "images",
    "alsoIn": [],
    "impl": "image-combine",
    "preset": {
      "direction": "horizontal"
    },
    "accepts": [
      "image"
    ],
    "multiple": true,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "side by side",
      "horizontal merge",
      "before after",
      "join images"
    ],
    "isNew": false
  },
  {
    "id": "browser-mockup",
    "name": "Browser Mockup",
    "description": "Put a screenshot in a browser window",
    "category": "images",
    "alsoIn": [],
    "impl": "screenshot-studio",
    "preset": {
      "frame": "browser"
    },
    "accepts": [
      "image"
    ],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "browser mockup",
      "mockup",
      "device frame",
      "screenshot frame"
    ],
    "isNew": false
  },
  {
    "id": "macos-window-frame",
    "name": "macOS Window Frame",
    "description": "Screenshot in a macOS window with traffic lights",
    "category": "images",
    "alsoIn": [],
    "impl": "screenshot-studio",
    "preset": {
      "frame": "macos"
    },
    "accepts": [
      "image"
    ],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "macos window frame",
      "mockup",
      "device frame",
      "screenshot frame"
    ],
    "isNew": false
  },
  {
    "id": "windows-window-frame",
    "name": "Windows Window Frame",
    "description": "Screenshot in a Windows-style title bar",
    "category": "images",
    "alsoIn": [],
    "impl": "screenshot-studio",
    "preset": {
      "frame": "windows"
    },
    "accepts": [
      "image"
    ],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "windows window frame",
      "mockup",
      "device frame",
      "screenshot frame"
    ],
    "isNew": false
  },
  {
    "id": "phone-mockup",
    "name": "Phone Mockup",
    "description": "Screenshot inside a modern phone frame",
    "category": "images",
    "alsoIn": [],
    "impl": "screenshot-studio",
    "preset": {
      "frame": "phone"
    },
    "accepts": [
      "image"
    ],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "phone mockup",
      "mockup",
      "device frame",
      "screenshot frame"
    ],
    "isNew": false
  },
  {
    "id": "laptop-mockup",
    "name": "Laptop Mockup",
    "description": "Screenshot on a laptop screen",
    "category": "images",
    "alsoIn": [],
    "impl": "screenshot-studio",
    "preset": {
      "frame": "laptop"
    },
    "accepts": [
      "image"
    ],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "laptop mockup",
      "mockup",
      "device frame",
      "screenshot frame"
    ],
    "isNew": false
  },
  {
    "id": "jpg-to-png",
    "name": "JPG to PNG",
    "description": "Convert JPG images to PNG, one or many",
    "category": "images",
    "alsoIn": [],
    "impl": "image-convert",
    "preset": {
      "format": "image/png"
    },
    "accepts": [
      "image"
    ],
    "multiple": true,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "jpg to png",
      "convert jpg",
      "jpg converter"
    ],
    "isNew": false
  },
  {
    "id": "png-to-jpg",
    "name": "PNG to JPG",
    "description": "Convert PNG images to JPG, one or many",
    "category": "images",
    "alsoIn": [],
    "impl": "image-convert",
    "preset": {
      "format": "image/jpeg"
    },
    "accepts": [
      "image"
    ],
    "multiple": true,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "png to jpg",
      "convert png",
      "png converter"
    ],
    "isNew": false
  },
  {
    "id": "jpg-to-webp",
    "name": "JPG to WebP",
    "description": "Convert JPG images to WebP, one or many",
    "category": "images",
    "alsoIn": [],
    "impl": "image-convert",
    "preset": {
      "format": "image/webp"
    },
    "accepts": [
      "image"
    ],
    "multiple": true,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "jpg to webp",
      "convert jpg",
      "jpg converter"
    ],
    "isNew": false
  },
  {
    "id": "png-to-webp",
    "name": "PNG to WebP",
    "description": "Convert PNG images to WebP, one or many",
    "category": "images",
    "alsoIn": [],
    "impl": "image-convert",
    "preset": {
      "format": "image/webp"
    },
    "accepts": [
      "image"
    ],
    "multiple": true,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "png to webp",
      "convert png",
      "png converter"
    ],
    "isNew": false
  },
  {
    "id": "webp-to-jpg",
    "name": "WebP to JPG",
    "description": "Convert WebP images to JPG, one or many",
    "category": "images",
    "alsoIn": [],
    "impl": "image-convert",
    "preset": {
      "format": "image/jpeg"
    },
    "accepts": [
      "image"
    ],
    "multiple": true,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "webp to jpg",
      "convert webp",
      "webp converter"
    ],
    "isNew": false
  },
  {
    "id": "webp-to-png",
    "name": "WebP to PNG",
    "description": "Convert WebP images to PNG, one or many",
    "category": "images",
    "alsoIn": [],
    "impl": "image-convert",
    "preset": {
      "format": "image/png"
    },
    "accepts": [
      "image"
    ],
    "multiple": true,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "webp to png",
      "convert webp",
      "webp converter"
    ],
    "isNew": false
  },
  {
    "id": "avif-to-jpg",
    "name": "AVIF to JPG",
    "description": "Convert AVIF images to JPG, one or many",
    "category": "images",
    "alsoIn": [],
    "impl": "image-convert",
    "preset": {
      "format": "image/jpeg"
    },
    "accepts": [
      "image"
    ],
    "multiple": true,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": "AVIF decoding needs Chrome, Edge, Firefox or Safari 16+.",
    "related": [],
    "keywords": [
      "avif to jpg",
      "convert avif",
      "avif converter"
    ],
    "isNew": false
  },
  {
    "id": "avif-to-png",
    "name": "AVIF to PNG",
    "description": "Convert AVIF images to PNG, one or many",
    "category": "images",
    "alsoIn": [],
    "impl": "image-convert",
    "preset": {
      "format": "image/png"
    },
    "accepts": [
      "image"
    ],
    "multiple": true,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": "AVIF decoding needs Chrome, Edge, Firefox or Safari 16+.",
    "related": [],
    "keywords": [
      "avif to png",
      "convert avif",
      "avif converter"
    ],
    "isNew": false
  },
  {
    "id": "bmp-to-png",
    "name": "BMP to PNG",
    "description": "Convert BMP images to PNG, one or many",
    "category": "images",
    "alsoIn": [],
    "impl": "image-convert",
    "preset": {
      "format": "image/png"
    },
    "accepts": [
      "image"
    ],
    "multiple": true,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "bmp to png",
      "convert bmp",
      "bmp converter"
    ],
    "isNew": false
  },
  {
    "id": "gif-to-png",
    "name": "GIF to PNG",
    "description": "Convert GIF images to PNG, one or many",
    "category": "images",
    "alsoIn": [],
    "impl": "image-convert",
    "preset": {
      "format": "image/png"
    },
    "accepts": [
      "image"
    ],
    "multiple": true,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": "Converts the first frame of animated GIFs.",
    "related": [],
    "keywords": [
      "gif to png",
      "convert gif",
      "gif converter"
    ],
    "isNew": false
  },
  {
    "id": "gif-maker",
    "name": "GIF Maker",
    "description": "Animated GIFs from a sequence of images",
    "category": "images",
    "alsoIn": [
      "media"
    ],
    "impl": "gif-maker",
    "preset": null,
    "accepts": [
      "image"
    ],
    "multiple": true,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": 80,
    "hint": null,
    "related": [],
    "keywords": [
      "gif maker",
      "animated gif",
      "make gif",
      "images to gif",
      "slideshow gif"
    ],
    "isNew": false
  },
  {
    "id": "favicon-generator",
    "name": "Favicon Generator",
    "description": "favicon.ico, PNG favicons, Apple touch and PWA icons from a logo or letter",
    "category": "images",
    "alsoIn": [
      "design",
      "developer"
    ],
    "impl": "favicon-generator",
    "preset": null,
    "accepts": [
      "image",
      "svg"
    ],
    "multiple": false,
    "featured": false,
    "action": true,
    "priority": 30,
    "multiPriority": null,
    "hint": null,
    "related": [
      "image-to-ico",
      "app-icon-generator",
      "text-favicon"
    ],
    "keywords": [
      "favicon",
      "favicon.ico",
      "favicon generator",
      "site icon",
      "apple touch icon",
      "pwa icons",
      "web manifest",
      "logo to favicon"
    ],
    "isNew": false
  },
  {
    "id": "text-favicon",
    "name": "Letter / Emoji Favicon",
    "description": "A favicon from a letter, initials or an emoji",
    "category": "images",
    "alsoIn": [
      "design"
    ],
    "impl": "favicon-generator",
    "preset": {
      "source": "text"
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
      "emoji favicon",
      "letter favicon",
      "initials icon",
      "text favicon",
      "monogram"
    ],
    "isNew": false
  },
  {
    "id": "image-to-ico",
    "name": "Image to ICO",
    "description": "Convert PNG, JPG or SVG to a multi-size .ico file",
    "category": "images",
    "alsoIn": [],
    "impl": "favicon-generator",
    "preset": {
      "mode": "ico"
    },
    "accepts": [
      "image",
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
      "png to ico",
      "jpg to ico",
      "svg to ico",
      "ico converter",
      "icon file",
      "windows icon"
    ],
    "isNew": false
  },
  {
    "id": "app-icon-generator",
    "name": "App Icon Generator",
    "description": "Every iOS and Android launcher icon size from one image",
    "category": "images",
    "alsoIn": [
      "developer"
    ],
    "impl": "favicon-generator",
    "preset": {
      "mode": "app"
    },
    "accepts": [
      "image",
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
      "app icon",
      "ios icon",
      "android icon",
      "mipmap",
      "launcher icon",
      "app store icon",
      "icon sizes",
      "appicon"
    ],
    "isNew": false
  },
  {
    "id": "remove-background",
    "name": "Remove Solid Background",
    "description": "Make plain or white backgrounds transparent, logos, products, signatures",
    "category": "images",
    "alsoIn": [],
    "impl": "background-remover",
    "preset": {
      "mode": "flood"
    },
    "accepts": [
      "image"
    ],
    "multiple": false,
    "featured": false,
    "action": true,
    "priority": 35,
    "multiPriority": null,
    "hint": "Works for plain or near-solid backgrounds. Busy photo backgrounds need an AI model, which isn’t used here.",
    "related": [
      "remove-white-background",
      "green-screen-remover",
      "signature-extractor"
    ],
    "keywords": [
      "remove background",
      "transparent background",
      "background remover",
      "cut out",
      "make transparent",
      "png transparent",
      "product photo"
    ],
    "isNew": false
  },
  {
    "id": "remove-white-background",
    "name": "Remove White Background",
    "description": "Turn white pixels transparent, including inside letters",
    "category": "images",
    "alsoIn": [],
    "impl": "background-remover",
    "preset": {
      "mode": "global",
      "color": "#ffffff"
    },
    "accepts": [
      "image"
    ],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "remove white background",
      "white to transparent",
      "logo transparent",
      "make white transparent"
    ],
    "isNew": false
  },
  {
    "id": "signature-extractor",
    "name": "Signature Extractor",
    "description": "Lift a handwritten signature off paper as a transparent PNG",
    "category": "images",
    "alsoIn": [
      "business"
    ],
    "impl": "background-remover",
    "preset": {
      "mode": "global"
    },
    "accepts": [
      "image"
    ],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": "Photograph the signature on plain paper in even light, then raise the tolerance until the paper disappears.",
    "related": [],
    "keywords": [
      "signature",
      "transparent signature",
      "scan signature",
      "signature png",
      "e-signature"
    ],
    "isNew": false
  },
  {
    "id": "green-screen-remover",
    "name": "Green Screen Remover",
    "description": "Chroma-key green or blue backgrounds with spill suppression",
    "category": "images",
    "alsoIn": [],
    "impl": "background-remover",
    "preset": {
      "mode": "chroma"
    },
    "accepts": [
      "image"
    ],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "green screen",
      "chroma key",
      "blue screen",
      "key out",
      "greenscreen"
    ],
    "isNew": false
  },
  {
    "id": "meme-generator",
    "name": "Meme Generator",
    "description": "Classic top and bottom text on any image",
    "category": "images",
    "alsoIn": [
      "social"
    ],
    "impl": "image-caption",
    "preset": {
      "mode": "meme"
    },
    "accepts": [
      "image"
    ],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "meme",
      "meme maker",
      "meme generator",
      "impact font",
      "top text bottom text",
      "funny"
    ],
    "isNew": false
  },
  {
    "id": "add-caption",
    "name": "Add Caption to Image",
    "description": "A clean caption bar above or below an image",
    "category": "images",
    "alsoIn": [
      "social"
    ],
    "impl": "image-caption",
    "preset": {
      "mode": "caption"
    },
    "accepts": [
      "image"
    ],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "caption image",
      "caption bar",
      "add caption",
      "image with text above",
      "screenshot caption"
    ],
    "isNew": false
  },
  {
    "id": "add-text-to-image",
    "name": "Add Text to Image",
    "description": "Place text with outline, font and position on a photo",
    "category": "images",
    "alsoIn": [],
    "impl": "image-caption",
    "preset": {
      "mode": "text"
    },
    "accepts": [
      "image"
    ],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "add text",
      "text on image",
      "write on photo",
      "text overlay",
      "photo text"
    ],
    "isNew": false
  },
  {
    "id": "image-to-ascii",
    "name": "Image to ASCII Art",
    "description": "Text art from an image, plain, Unicode blocks or coloured HTML",
    "category": "images",
    "alsoIn": [
      "text"
    ],
    "impl": "image-ascii",
    "preset": null,
    "accepts": [
      "image"
    ],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "ascii art",
      "image to text",
      "ascii",
      "text art",
      "unicode art",
      "braille art"
    ],
    "isNew": false
  },
  {
    "id": "sprite-sheet-generator",
    "name": "Sprite Sheet Generator",
    "description": "Pack icons or frames into one PNG with CSS and JSON",
    "category": "images",
    "alsoIn": [
      "developer",
      "design"
    ],
    "impl": "sprite-sheet",
    "preset": null,
    "accepts": [
      "image"
    ],
    "multiple": true,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "sprite sheet",
      "css sprites",
      "texture atlas",
      "spritesheet",
      "game sprites",
      "icon sprite"
    ],
    "isNew": false
  },
  {
    "id": "placeholder-image",
    "name": "Placeholder Image Generator",
    "description": "Dummy images of any size as PNG, JPG, WebP or SVG",
    "category": "images",
    "alsoIn": [
      "developer",
      "design"
    ],
    "impl": "placeholder-image",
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
      "placeholder",
      "dummy image",
      "placeholder image",
      "mockup image",
      "image size",
      "fake image"
    ],
    "isNew": false
  },
  {
    "id": "image-to-base64",
    "name": "Image to Base64",
    "description": "Encode an image as a Base64 data URI for HTML or CSS",
    "category": "images",
    "alsoIn": [
      "developer"
    ],
    "impl": "base64",
    "preset": {
      "tab": "file"
    },
    "accepts": [
      "image"
    ],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "image to base64",
      "data uri",
      "base64 image",
      "inline image",
      "img to base64",
      "css background base64"
    ],
    "isNew": false
  },
  {
    "id": "passport-photo",
    "name": "Passport & Visa Photo Maker",
    "description": "Crop portraits to US, Schengen, UK, or India sizes on a printable 4×6 in sheet",
    "category": "images",
    "alsoIn": [
      "utilities"
    ],
    "impl": "passport-photo",
    "preset": null,
    "accepts": [
      "image"
    ],
    "multiple": false,
    "featured": true,
    "action": true,
    "priority": 98,
    "multiPriority": null,
    "hint": "300 DPI printable 4×6 inch layout sheet with cut guides",
    "related": [
      "resize-image",
      "background-remover"
    ],
    "keywords": [
      "passport",
      "visa",
      "id",
      "photo",
      "4x6",
      "35x45",
      "2x2",
      "crop"
    ],
    "isNew": true
  }
];

export const TOOL_MAP: Record<string, ToolMetadata> = Object.fromEntries(
  CATEGORY_TOOLS.map((t) => [t.id, t])
);
