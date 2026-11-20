import type { CategoryInfo, ToolMetadata } from "@/engines/types";

export const CATEGORY_INFO: CategoryInfo = {
  "id": "text",
  "name": "Text",
  "title": "Text tools",
  "description": "Write, clean, count and transform text.",
  "accent": "green"
};

export const CATEGORY_TOOLS: ToolMetadata[] = [
  {
    "id": "markdown-editor",
    "name": "Markdown Editor",
    "description": "Write Markdown with a live, sanitized preview",
    "category": "text",
    "alsoIn": [],
    "impl": "markdown-editor",
    "preset": null,
    "accepts": [
      "markdown",
      "text"
    ],
    "multiple": false,
    "featured": true,
    "action": true,
    "priority": 90,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "markdown",
      "md",
      "editor",
      "readme",
      "write",
      "notes"
    ],
    "isNew": false
  },
  {
    "id": "markdown-preview",
    "name": "Markdown Preview",
    "description": "Render a Markdown file full-width",
    "category": "text",
    "alsoIn": [],
    "impl": "markdown-editor",
    "preset": {
      "layout": "preview"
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
      "markdown preview",
      "render",
      "view md",
      "readme viewer"
    ],
    "isNew": false
  },
  {
    "id": "latex-editor",
    "name": "LaTeX Editor",
    "description": "Write LaTeX and compile real PDFs in your browser with TeX Live",
    "category": "text",
    "alsoIn": [
      "pdf"
    ],
    "impl": "latex-editor",
    "preset": null,
    "accepts": [],
    "multiple": false,
    "featured": true,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": "The first compile downloads TeX Live (~130 MB) into this browser once. Projects and PDFs never leave this device.",
    "related": [
      "markdown-editor",
      "markdown-to-pdf",
      "pdf-viewer"
    ],
    "keywords": [
      "latex",
      "tex",
      "overleaf",
      "overleaf alternative",
      "online latex editor",
      "pdflatex",
      "xelatex",
      "bibtex",
      "beamer",
      "tikz",
      "equation",
      "math",
      "thesis",
      "paper",
      "resume",
      "cv"
    ],
    "isNew": false
  },
  {
    "id": "text-cleaner",
    "name": "Text Cleaner",
    "description": "Trim, dedupe, sort and clean up messy text",
    "category": "text",
    "alsoIn": [],
    "impl": "text-cleaner",
    "preset": null,
    "accepts": [
      "text",
      "csv",
      "markdown"
    ],
    "multiple": false,
    "featured": true,
    "action": true,
    "priority": 40,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "clean",
      "trim",
      "whitespace",
      "dedupe",
      "sort",
      "strip html",
      "smart quotes"
    ],
    "isNew": false
  },
  {
    "id": "text-analyzer",
    "name": "Text Analyzer",
    "description": "Words, sentences, paragraphs, reading time",
    "category": "text",
    "alsoIn": [],
    "impl": "text-analyzer",
    "preset": null,
    "accepts": [
      "text",
      "markdown"
    ],
    "multiple": false,
    "featured": false,
    "action": true,
    "priority": 50,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "analyze",
      "statistics",
      "readability",
      "sentences",
      "paragraphs"
    ],
    "isNew": false
  },
  {
    "id": "word-counter",
    "name": "Word Counter",
    "description": "Count words as you type or paste",
    "category": "text",
    "alsoIn": [],
    "impl": "text-analyzer",
    "preset": {
      "focus": "words"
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
      "word count",
      "count words",
      "essay",
      "length"
    ],
    "isNew": false
  },
  {
    "id": "character-counter",
    "name": "Character Counter",
    "description": "Characters with and without spaces, bytes",
    "category": "text",
    "alsoIn": [],
    "impl": "text-analyzer",
    "preset": {
      "focus": "characters"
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
      "character count",
      "letters",
      "tweet length",
      "chars",
      "bytes"
    ],
    "isNew": false
  },
  {
    "id": "reading-time",
    "name": "Reading Time",
    "description": "Estimate reading and speaking time",
    "category": "text",
    "alsoIn": [],
    "impl": "text-analyzer",
    "preset": {
      "focus": "time"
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
      "reading time",
      "speaking time",
      "minutes to read",
      "wpm"
    ],
    "isNew": false
  },
  {
    "id": "remove-duplicate-lines",
    "name": "Remove Duplicate Lines",
    "description": "Keep the first of every repeated line",
    "category": "text",
    "alsoIn": [],
    "impl": "text-cleaner",
    "preset": {
      "ops": "dedupeLines"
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
      "duplicate lines",
      "unique lines",
      "dedupe"
    ],
    "isNew": false
  },
  {
    "id": "sort-lines",
    "name": "Sort Lines",
    "description": "Alphabetical, natural or by length",
    "category": "text",
    "alsoIn": [],
    "impl": "text-cleaner",
    "preset": {
      "ops": "sortNatural"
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
      "sort lines",
      "alphabetize",
      "order"
    ],
    "isNew": false
  },
  {
    "id": "reverse-lines",
    "name": "Reverse Lines",
    "description": "Flip the order of lines",
    "category": "text",
    "alsoIn": [],
    "impl": "text-cleaner",
    "preset": {
      "ops": "reverseLines"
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
      "reverse lines",
      "flip",
      "invert order"
    ],
    "isNew": false
  },
  {
    "id": "remove-empty-lines",
    "name": "Remove Empty Lines",
    "description": "Delete blank lines",
    "category": "text",
    "alsoIn": [],
    "impl": "text-cleaner",
    "preset": {
      "ops": "removeEmptyLines"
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
      "empty lines",
      "blank lines",
      "remove gaps"
    ],
    "isNew": false
  },
  {
    "id": "extract-urls",
    "name": "Extract URLs",
    "description": "Pull every link out of text",
    "category": "text",
    "alsoIn": [],
    "impl": "text-cleaner",
    "preset": {
      "mode": "extract",
      "kind": "urls"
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
      "extract urls",
      "links",
      "find links"
    ],
    "isNew": false
  },
  {
    "id": "extract-emails",
    "name": "Extract Emails",
    "description": "Find every email address",
    "category": "text",
    "alsoIn": [],
    "impl": "text-cleaner",
    "preset": {
      "mode": "extract",
      "kind": "emails"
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
      "extract emails",
      "email addresses",
      "harvest"
    ],
    "isNew": false
  },
  {
    "id": "extract-hashtags",
    "name": "Extract Hashtags",
    "description": "Collect #hashtags from posts",
    "category": "text",
    "alsoIn": [
      "social"
    ],
    "impl": "text-cleaner",
    "preset": {
      "mode": "extract",
      "kind": "hashtags"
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
      "hashtags",
      "tags",
      "social"
    ],
    "isNew": false
  },
  {
    "id": "extract-mentions",
    "name": "Extract Mentions",
    "description": "Collect @mentions from posts",
    "category": "text",
    "alsoIn": [
      "social"
    ],
    "impl": "text-cleaner",
    "preset": {
      "mode": "extract",
      "kind": "mentions"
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
      "mentions",
      "handles",
      "usernames",
      "social"
    ],
    "isNew": false
  },
  {
    "id": "case-converter",
    "name": "Case Converter",
    "description": "UPPER, lower, Title, Sentence and code cases",
    "category": "text",
    "alsoIn": [],
    "impl": "case-converter",
    "preset": null,
    "accepts": [
      "text"
    ],
    "multiple": false,
    "featured": false,
    "action": true,
    "priority": 20,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "case",
      "uppercase",
      "lowercase",
      "title case",
      "sentence case"
    ],
    "isNew": false
  },
  {
    "id": "camel-case",
    "name": "camelCase",
    "description": "Convert text to camelCase",
    "category": "text",
    "alsoIn": [
      "developer"
    ],
    "impl": "case-converter",
    "preset": {
      "case": "camel"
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
      "camelcase",
      "case",
      "convert",
      "variable name",
      "camel"
    ],
    "isNew": false
  },
  {
    "id": "pascal-case",
    "name": "PascalCase",
    "description": "Convert text to PascalCase",
    "category": "text",
    "alsoIn": [
      "developer"
    ],
    "impl": "case-converter",
    "preset": {
      "case": "pascal"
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
      "pascalcase",
      "case",
      "convert",
      "variable name",
      "pascal"
    ],
    "isNew": false
  },
  {
    "id": "snake-case",
    "name": "snake_case",
    "description": "Convert text to snake_case",
    "category": "text",
    "alsoIn": [
      "developer"
    ],
    "impl": "case-converter",
    "preset": {
      "case": "snake"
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
      "snake_case",
      "case",
      "convert",
      "variable name",
      "snake"
    ],
    "isNew": false
  },
  {
    "id": "kebab-case",
    "name": "kebab-case",
    "description": "Convert text to kebab-case",
    "category": "text",
    "alsoIn": [
      "developer"
    ],
    "impl": "case-converter",
    "preset": {
      "case": "kebab"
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
      "kebab-case",
      "case",
      "convert",
      "variable name",
      "kebab"
    ],
    "isNew": false
  },
  {
    "id": "slug-generator",
    "name": "Slug Generator",
    "description": "Turn titles into clean URL slugs",
    "category": "text",
    "alsoIn": [
      "developer"
    ],
    "impl": "slug-generator",
    "preset": null,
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
      "slug",
      "url",
      "permalink",
      "seo",
      "slugify"
    ],
    "isNew": false
  },
  {
    "id": "lorem-ipsum",
    "name": "Lorem Ipsum",
    "description": "Placeholder paragraphs, sentences or words",
    "category": "text",
    "alsoIn": [
      "design"
    ],
    "impl": "lorem-ipsum",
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
      "lorem ipsum",
      "placeholder",
      "dummy text",
      "filler"
    ],
    "isNew": false
  },
  {
    "id": "text-diff",
    "name": "Text Diff",
    "description": "Compare two versions of any text",
    "category": "text",
    "alsoIn": [],
    "impl": "diff-checker",
    "preset": {
      "mode": "text"
    },
    "accepts": [
      "text"
    ],
    "multiple": true,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "text diff",
      "compare text",
      "changes",
      "track changes"
    ],
    "isNew": false
  },
  {
    "id": "find-replace",
    "name": "Find & Replace",
    "description": "Replace text with plain or regex search",
    "category": "text",
    "alsoIn": [],
    "impl": "find-replace",
    "preset": null,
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
      "find and replace",
      "search replace",
      "substitute",
      "bulk replace"
    ],
    "isNew": false
  },
  {
    "id": "line-numbers",
    "name": "Line Numbers",
    "description": "Add or remove line numbers",
    "category": "text",
    "alsoIn": [],
    "impl": "line-numbers",
    "preset": null,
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
      "line numbers",
      "number lines",
      "prefix",
      "remove numbering"
    ],
    "isNew": false
  },
  {
    "id": "whitespace-visualizer",
    "name": "Whitespace Visualizer",
    "description": "Reveal tabs, NBSPs and invisible characters",
    "category": "text",
    "alsoIn": [
      "developer"
    ],
    "impl": "whitespace-visualizer",
    "preset": null,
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
      "whitespace",
      "invisible characters",
      "zero width",
      "nbsp",
      "tabs",
      "hidden characters"
    ],
    "isNew": false
  },
  {
    "id": "markdown-to-html",
    "name": "Markdown to HTML",
    "description": "Convert Markdown to clean, sanitized HTML",
    "category": "text",
    "alsoIn": [],
    "impl": "markdown-tools",
    "preset": {
      "mode": "to-html"
    },
    "accepts": [
      "markdown"
    ],
    "multiple": false,
    "featured": false,
    "action": true,
    "priority": 25,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "markdown to html",
      "md to html",
      "convert markdown"
    ],
    "isNew": false
  },
  {
    "id": "html-to-markdown",
    "name": "HTML to Markdown",
    "description": "Convert HTML (sanitized first) into Markdown",
    "category": "text",
    "alsoIn": [],
    "impl": "markdown-tools",
    "preset": {
      "mode": "from-html"
    },
    "accepts": [
      "html"
    ],
    "multiple": false,
    "featured": false,
    "action": true,
    "priority": 25,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "html to markdown",
      "html to md",
      "convert html"
    ],
    "isNew": false
  },
  {
    "id": "markdown-toc",
    "name": "Markdown TOC Generator",
    "description": "Table of contents with GitHub-style anchors",
    "category": "text",
    "alsoIn": [],
    "impl": "markdown-tools",
    "preset": {
      "mode": "toc"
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
      "markdown toc",
      "table of contents",
      "readme toc",
      "anchors"
    ],
    "isNew": false
  },
  {
    "id": "markdown-link-extractor",
    "name": "Markdown Link Extractor",
    "description": "Every link, image and reference in a Markdown file",
    "category": "text",
    "alsoIn": [],
    "impl": "markdown-tools",
    "preset": {
      "mode": "links"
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
      "markdown links",
      "extract links",
      "link checker"
    ],
    "isNew": false
  },
  {
    "id": "markdown-formatter",
    "name": "Markdown Formatter",
    "description": "Consistent headings, bullets and spacing",
    "category": "text",
    "alsoIn": [],
    "impl": "markdown-tools",
    "preset": {
      "mode": "format"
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
      "markdown formatter",
      "format markdown",
      "prettify markdown",
      "lint markdown"
    ],
    "isNew": false
  },
  {
    "id": "duplicate-word-finder",
    "name": "Duplicate Word Finder",
    "description": "Overused words and accidental doubles like “the the”",
    "category": "text",
    "alsoIn": [],
    "impl": "text-repeats",
    "preset": {
      "mode": "words"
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
      "duplicate words",
      "repeated words",
      "overused words",
      "word frequency"
    ],
    "isNew": false
  },
  {
    "id": "repeated-phrase-finder",
    "name": "Repeated Phrase Finder",
    "description": "Phrases you used more than once",
    "category": "text",
    "alsoIn": [],
    "impl": "text-repeats",
    "preset": {
      "mode": "phrases"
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
      "repeated phrases",
      "n-grams",
      "duplicate sentences",
      "phrase frequency"
    ],
    "isNew": false
  },
  {
    "id": "shuffle-lines",
    "name": "Shuffle Lines",
    "description": "Randomize the order of lines",
    "category": "text",
    "alsoIn": [],
    "impl": "text-cleaner",
    "preset": {
      "ops": "shuffleLines"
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
      "shuffle lines",
      "randomize",
      "random order"
    ],
    "isNew": false
  },
  {
    "id": "trim-whitespace",
    "name": "Trim Whitespace",
    "description": "Remove spaces at the start and end of every line",
    "category": "text",
    "alsoIn": [],
    "impl": "text-cleaner",
    "preset": {
      "ops": "trimLines"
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
      "trim",
      "whitespace",
      "leading spaces",
      "trailing spaces"
    ],
    "isNew": false
  },
  {
    "id": "remove-extra-spaces",
    "name": "Remove Extra Spaces",
    "description": "Collapse runs of spaces into one",
    "category": "text",
    "alsoIn": [],
    "impl": "text-cleaner",
    "preset": {
      "ops": "collapseSpaces"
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
      "extra spaces",
      "double spaces",
      "collapse spaces"
    ],
    "isNew": false
  },
  {
    "id": "strip-html-tags",
    "name": "Strip HTML Tags",
    "description": "Plain text from HTML markup",
    "category": "text",
    "alsoIn": [],
    "impl": "text-cleaner",
    "preset": {
      "ops": "stripHtml"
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
      "strip html",
      "remove tags",
      "html to text"
    ],
    "isNew": false
  },
  {
    "id": "smart-quotes",
    "name": "Smart Quotes to Straight",
    "description": "Replace curly quotes and apostrophes with straight ones",
    "category": "text",
    "alsoIn": [],
    "impl": "text-cleaner",
    "preset": {
      "ops": "smartQuotesToStraight"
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
      "smart quotes",
      "curly quotes",
      "straight quotes"
    ],
    "isNew": false
  },
  {
    "id": "extract-numbers",
    "name": "Extract Numbers",
    "description": "Pull every number out of text",
    "category": "text",
    "alsoIn": [],
    "impl": "text-cleaner",
    "preset": {
      "mode": "extract",
      "kind": "numbers"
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
      "extract numbers",
      "find numbers",
      "digits"
    ],
    "isNew": false
  },
  {
    "id": "extract-phone-numbers",
    "name": "Extract Phone Numbers",
    "description": "Find phone numbers in text",
    "category": "text",
    "alsoIn": [],
    "impl": "text-cleaner",
    "preset": {
      "mode": "extract",
      "kind": "phones"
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
      "extract phone",
      "phone numbers",
      "find phones"
    ],
    "isNew": false
  },
  {
    "id": "constant-case",
    "name": "CONSTANT_CASE",
    "description": "Convert text to CONSTANT_CASE",
    "category": "text",
    "alsoIn": [
      "developer"
    ],
    "impl": "case-converter",
    "preset": {
      "case": "screamingSnake"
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
      "constant_case",
      "case",
      "convert",
      "variable name",
      "screamingSnake"
    ],
    "isNew": false
  },
  {
    "id": "dot-case",
    "name": "dot.case",
    "description": "Convert text to dot.case",
    "category": "text",
    "alsoIn": [
      "developer"
    ],
    "impl": "case-converter",
    "preset": {
      "case": "dot"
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
      "dot.case",
      "case",
      "convert",
      "variable name",
      "dot"
    ],
    "isNew": false
  },
  {
    "id": "path-case",
    "name": "path/case",
    "description": "Convert text to path/case",
    "category": "text",
    "alsoIn": [
      "developer"
    ],
    "impl": "case-converter",
    "preset": {
      "case": "path"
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
      "path/case",
      "case",
      "convert",
      "variable name",
      "path"
    ],
    "isNew": false
  },
  {
    "id": "lowercase",
    "name": "lowercase",
    "description": "Convert text to lowercase",
    "category": "text",
    "alsoIn": [
      "developer"
    ],
    "impl": "case-converter",
    "preset": {
      "case": "lower"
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
      "lowercase",
      "case",
      "convert",
      "variable name",
      "lower"
    ],
    "isNew": false
  },
  {
    "id": "uppercase",
    "name": "UPPERCASE",
    "description": "Convert text to UPPERCASE",
    "category": "text",
    "alsoIn": [
      "developer"
    ],
    "impl": "case-converter",
    "preset": {
      "case": "upper"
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
      "uppercase",
      "case",
      "convert",
      "variable name",
      "upper"
    ],
    "isNew": false
  },
  {
    "id": "title-case",
    "name": "Title Case",
    "description": "Convert text to Title Case",
    "category": "text",
    "alsoIn": [
      "developer"
    ],
    "impl": "case-converter",
    "preset": {
      "case": "title"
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
      "title case",
      "case",
      "convert",
      "variable name",
      "title"
    ],
    "isNew": false
  },
  {
    "id": "sentence-case",
    "name": "Sentence case",
    "description": "Convert text to Sentence case",
    "category": "text",
    "alsoIn": [
      "developer"
    ],
    "impl": "case-converter",
    "preset": {
      "case": "sentence"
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
      "sentence case",
      "case",
      "convert",
      "variable name",
      "sentence"
    ],
    "isNew": false
  },
  {
    "id": "sentence-counter",
    "name": "Sentence Counter",
    "description": "Sentences, average length and readability",
    "category": "text",
    "alsoIn": [],
    "impl": "text-analyzer",
    "preset": null,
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
      "sentence count",
      "count sentences",
      "sentences"
    ],
    "isNew": false
  },
  {
    "id": "paragraph-counter",
    "name": "Paragraph Counter",
    "description": "How many paragraphs, words per paragraph",
    "category": "text",
    "alsoIn": [],
    "impl": "text-analyzer",
    "preset": null,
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
      "paragraph count",
      "count paragraphs"
    ],
    "isNew": false
  },
  {
    "id": "line-counter",
    "name": "Line Counter",
    "description": "Lines, blank lines and the longest line",
    "category": "text",
    "alsoIn": [],
    "impl": "text-analyzer",
    "preset": null,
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
      "line count",
      "count lines",
      "number of lines"
    ],
    "isNew": false
  },
  {
    "id": "markdown-diff",
    "name": "Markdown Diff",
    "description": "Compare two Markdown documents line by line",
    "category": "text",
    "alsoIn": [],
    "impl": "diff-checker",
    "preset": null,
    "accepts": [
      "markdown",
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
      "markdown diff",
      "compare markdown",
      "readme diff"
    ],
    "isNew": false
  },
  {
    "id": "fancy-text-generator",
    "name": "Fancy Text Generator",
    "description": "30 Unicode styles: bold, script, bubbles, upside-down, that paste anywhere",
    "category": "text",
    "alsoIn": [
      "social"
    ],
    "impl": "fancy-text",
    "preset": null,
    "accepts": [
      "text"
    ],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [
      "bold-text-generator",
      "cursive-text-generator",
      "upside-down-text",
      "fancy-to-plain-text"
    ],
    "keywords": [
      "fancy text",
      "font generator",
      "instagram fonts",
      "cool text",
      "unicode text",
      "stylish text",
      "bio fonts"
    ],
    "isNew": false
  },
  {
    "id": "bold-text-generator",
    "name": "Bold Text Generator",
    "description": "𝐁𝐨𝐥𝐝 Unicode text for posts and bios",
    "category": "text",
    "alsoIn": [
      "social"
    ],
    "impl": "fancy-text",
    "preset": {
      "style": "bold"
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
      "bold text",
      "bold font",
      "bold letters",
      "bold unicode"
    ],
    "isNew": false
  },
  {
    "id": "italic-text-generator",
    "name": "Italic Text Generator",
    "description": "𝘐𝘵𝘢𝘭𝘪𝘤 Unicode text that pastes anywhere",
    "category": "text",
    "alsoIn": [
      "social"
    ],
    "impl": "fancy-text",
    "preset": {
      "style": "italic"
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
      "italic text",
      "italic font",
      "slanted text"
    ],
    "isNew": false
  },
  {
    "id": "cursive-text-generator",
    "name": "Cursive Text Generator",
    "description": "𝒮𝒸𝓇𝒾𝓅𝓉 and cursive Unicode letters",
    "category": "text",
    "alsoIn": [
      "social"
    ],
    "impl": "fancy-text",
    "preset": {
      "style": "script"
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
      "cursive text",
      "script font",
      "calligraphy text",
      "handwriting font"
    ],
    "isNew": false
  },
  {
    "id": "strikethrough-text",
    "name": "Strikethrough Text",
    "description": "S̶t̶r̶i̶k̶e̶ through text with combining marks",
    "category": "text",
    "alsoIn": [
      "social"
    ],
    "impl": "fancy-text",
    "preset": {
      "style": "strikethrough"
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
      "strikethrough",
      "cross out text",
      "strike text",
      "underline text"
    ],
    "isNew": false
  },
  {
    "id": "upside-down-text",
    "name": "Upside Down Text",
    "description": "Flip text upside down (ʇxǝʇ uʍop ǝpısdn)",
    "category": "text",
    "alsoIn": [
      "social"
    ],
    "impl": "fancy-text",
    "preset": {
      "style": "upside-down"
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
      "upside down text",
      "flip text",
      "reverse text",
      "australian text"
    ],
    "isNew": false
  },
  {
    "id": "small-caps-text",
    "name": "Small Caps Text",
    "description": "sᴍᴀʟʟ ᴄᴀᴘs Unicode text",
    "category": "text",
    "alsoIn": [
      "social"
    ],
    "impl": "fancy-text",
    "preset": {
      "style": "small-caps"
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
      "small caps",
      "tiny text",
      "small capitals"
    ],
    "isNew": false
  },
  {
    "id": "bubble-text",
    "name": "Bubble Text",
    "description": "Ⓒⓘⓡⓒⓛⓔⓓ and squared letters",
    "category": "text",
    "alsoIn": [
      "social"
    ],
    "impl": "fancy-text",
    "preset": {
      "style": "circled"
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
      "bubble text",
      "circle letters",
      "bubble letters",
      "squared text"
    ],
    "isNew": false
  },
  {
    "id": "fancy-to-plain-text",
    "name": "Fancy Text to Plain Text",
    "description": "Turn Unicode-styled text back into normal letters",
    "category": "text",
    "alsoIn": [],
    "impl": "fancy-text",
    "preset": {
      "dir": "plain"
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
      "remove fancy font",
      "normalize unicode",
      "plain text",
      "unstyle text",
      "nfkc"
    ],
    "isNew": false
  }
];

export const TOOL_MAP: Record<string, ToolMetadata> = Object.fromEntries(
  CATEGORY_TOOLS.map((t) => [t.id, t])
);
