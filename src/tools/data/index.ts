import type { CategoryInfo, ToolMetadata } from "@/engines/types";

export const CATEGORY_INFO: CategoryInfo = {
  "id": "data",
  "name": "Data",
  "title": "Data tools",
  "description": "Explore, clean, chart and convert CSV and JSON.",
  "accent": "teal"
};

export const CATEGORY_TOOLS: ToolMetadata[] = [
  {
    "id": "csv-studio",
    "name": "CSV Studio",
    "description": "Explore, profile, clean, chart and export tabular data",
    "category": "data",
    "alsoIn": [],
    "impl": "csv-studio",
    "preset": null,
    "accepts": [
      "csv"
    ],
    "multiple": false,
    "featured": true,
    "action": true,
    "priority": 100,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "csv",
      "tsv",
      "table",
      "spreadsheet",
      "data",
      "excel",
      "viewer",
      "explorer"
    ],
    "isNew": false
  },
  {
    "id": "json-studio",
    "name": "JSON Studio",
    "description": "Format, validate, explore and convert JSON",
    "category": "data",
    "alsoIn": [
      "developer"
    ],
    "impl": "json-studio",
    "preset": null,
    "accepts": [
      "json"
    ],
    "multiple": false,
    "featured": true,
    "action": true,
    "priority": 100,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "json",
      "format",
      "beautify",
      "minify",
      "validate",
      "tree",
      "yaml",
      "schema",
      "viewer"
    ],
    "isNew": false
  },
  {
    "id": "csv-analyzer",
    "name": "CSV Analyzer",
    "description": "Column types, statistics, distributions and outliers",
    "category": "data",
    "alsoIn": [],
    "impl": "csv-studio",
    "preset": {
      "tab": "columns"
    },
    "accepts": [
      "csv"
    ],
    "multiple": false,
    "featured": false,
    "action": true,
    "priority": 80,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "analyze",
      "statistics",
      "profile",
      "mean",
      "median",
      "std dev",
      "columns",
      "dataset profiler"
    ],
    "isNew": false
  },
  {
    "id": "csv-cleaner",
    "name": "CSV Cleaner",
    "description": "Trim, dedupe, rename, split and convert columns",
    "category": "data",
    "alsoIn": [],
    "impl": "csv-studio",
    "preset": {
      "tab": "table",
      "focus": "clean"
    },
    "accepts": [
      "csv"
    ],
    "multiple": false,
    "featured": false,
    "action": true,
    "priority": 79,
    "multiPriority": null,
    "hint": "Cleaning operations are in the panel on the right. Every change can be undone.",
    "related": [],
    "keywords": [
      "clean",
      "trim",
      "whitespace",
      "dedupe",
      "rename",
      "case",
      "find replace",
      "convert types"
    ],
    "isNew": false
  },
  {
    "id": "csv-chart",
    "name": "CSV Charts",
    "description": "Bar, line, histogram, scatter and pie charts",
    "category": "data",
    "alsoIn": [],
    "impl": "csv-studio",
    "preset": {
      "tab": "chart"
    },
    "accepts": [
      "csv"
    ],
    "multiple": false,
    "featured": false,
    "action": true,
    "priority": 70,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "chart",
      "graph",
      "visualize",
      "plot",
      "bar chart",
      "line chart",
      "histogram",
      "scatter",
      "pie",
      "data visualizer"
    ],
    "isNew": false
  },
  {
    "id": "csv-duplicates",
    "name": "Duplicate Row Finder",
    "description": "Count and remove exact duplicate rows",
    "category": "data",
    "alsoIn": [],
    "impl": "csv-studio",
    "preset": {
      "tab": "table",
      "focus": "clean"
    },
    "accepts": [
      "csv"
    ],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": 60,
    "multiPriority": null,
    "hint": "The duplicate count is shown above the table. Use “Dedupe” in Clean dataset to remove them.",
    "related": [],
    "keywords": [
      "duplicates",
      "dedupe",
      "unique rows",
      "duplicate finder"
    ],
    "isNew": false
  },
  {
    "id": "csv-missing",
    "name": "Missing Value Analyzer",
    "description": "Find empty cells per column at a glance",
    "category": "data",
    "alsoIn": [],
    "impl": "csv-studio",
    "preset": {
      "tab": "columns"
    },
    "accepts": [
      "csv"
    ],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": 55,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "missing",
      "empty",
      "null",
      "blank",
      "completeness",
      "data quality"
    ],
    "isNew": false
  },
  {
    "id": "csv-split-column",
    "name": "Column Splitter",
    "description": "Split one column into several by a delimiter",
    "category": "data",
    "alsoIn": [],
    "impl": "csv-studio",
    "preset": {
      "tab": "table",
      "focus": "clean"
    },
    "accepts": [
      "csv"
    ],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": 50,
    "multiPriority": null,
    "hint": "Select a column header, then use “Split column” in the panel.",
    "related": [],
    "keywords": [
      "split column",
      "separate",
      "delimiter",
      "first last name"
    ],
    "isNew": false
  },
  {
    "id": "csv-merge-columns",
    "name": "Column Merger",
    "description": "Join columns into one with a separator",
    "category": "data",
    "alsoIn": [],
    "impl": "csv-studio",
    "preset": {
      "tab": "table",
      "focus": "clean"
    },
    "accepts": [
      "csv"
    ],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": 49,
    "multiPriority": null,
    "hint": "Select a column header, then use “Merge columns” in the panel.",
    "related": [],
    "keywords": [
      "merge columns",
      "concatenate",
      "join columns",
      "combine"
    ],
    "isNew": false
  },
  {
    "id": "csv-sort-filter",
    "name": "Sort & Filter Data",
    "description": "Sort by any column and filter rows instantly",
    "category": "data",
    "alsoIn": [],
    "impl": "csv-studio",
    "preset": {
      "tab": "table"
    },
    "accepts": [
      "csv"
    ],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": 48,
    "multiPriority": null,
    "hint": "Click a column header to sort. Add filters above the table.",
    "related": [],
    "keywords": [
      "sort",
      "filter",
      "search rows",
      "query",
      "data sorter",
      "data filter"
    ],
    "isNew": false
  },
  {
    "id": "csv-to-json",
    "name": "CSV to JSON",
    "description": "Turn CSV rows into a JSON array of objects",
    "category": "data",
    "alsoIn": [],
    "impl": "json-csv",
    "preset": {
      "direction": "csv-to-json"
    },
    "accepts": [
      "csv"
    ],
    "multiple": false,
    "featured": false,
    "action": true,
    "priority": 45,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "csv to json",
      "convert",
      "array",
      "objects"
    ],
    "isNew": false
  },
  {
    "id": "json-to-csv",
    "name": "JSON to CSV",
    "description": "Flatten JSON arrays into a spreadsheet",
    "category": "data",
    "alsoIn": [],
    "impl": "json-csv",
    "preset": {
      "direction": "json-to-csv"
    },
    "accepts": [
      "json"
    ],
    "multiple": false,
    "featured": false,
    "action": true,
    "priority": 45,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "json to csv",
      "flatten",
      "spreadsheet",
      "export",
      "excel"
    ],
    "isNew": false
  },
  {
    "id": "json-formatter",
    "name": "JSON Formatter",
    "description": "Beautify or minify JSON with your indentation",
    "category": "data",
    "alsoIn": [
      "developer"
    ],
    "impl": "json-studio",
    "preset": {
      "view": "raw"
    },
    "accepts": [
      "json"
    ],
    "multiple": false,
    "featured": false,
    "action": true,
    "priority": 90,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "json formatter",
      "beautify",
      "pretty print",
      "minify",
      "indent"
    ],
    "isNew": false
  },
  {
    "id": "json-validator",
    "name": "JSON Validator",
    "description": "Find syntax errors with exact line and column",
    "category": "data",
    "alsoIn": [
      "developer"
    ],
    "impl": "json-studio",
    "preset": {
      "view": "raw"
    },
    "accepts": [
      "json"
    ],
    "multiple": false,
    "featured": false,
    "action": true,
    "priority": 85,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "json validator",
      "lint",
      "syntax error",
      "validate",
      "check json"
    ],
    "isNew": false
  },
  {
    "id": "json-viewer",
    "name": "JSON Viewer",
    "description": "Collapsible tree view for large documents",
    "category": "data",
    "alsoIn": [
      "developer"
    ],
    "impl": "json-studio",
    "preset": {
      "view": "tree"
    },
    "accepts": [
      "json"
    ],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": 84,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "json viewer",
      "tree",
      "explore",
      "collapse",
      "navigate"
    ],
    "isNew": false
  },
  {
    "id": "json-schema",
    "name": "JSON Schema Generator",
    "description": "Infer a JSON Schema from sample data",
    "category": "data",
    "alsoIn": [
      "developer"
    ],
    "impl": "json-studio",
    "preset": {
      "view": "schema"
    },
    "accepts": [
      "json"
    ],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": 60,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "json schema",
      "infer",
      "generate schema",
      "types",
      "draft 2020"
    ],
    "isNew": false
  },
  {
    "id": "json-diff",
    "name": "JSON Diff",
    "description": "Compare two JSON documents, key order ignored",
    "category": "data",
    "alsoIn": [
      "developer"
    ],
    "impl": "diff-checker",
    "preset": {
      "mode": "json"
    },
    "accepts": [
      "json"
    ],
    "multiple": true,
    "featured": false,
    "action": false,
    "priority": 50,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "json diff",
      "compare json",
      "difference",
      "changes"
    ],
    "isNew": false
  },
  {
    "id": "tsv-to-csv",
    "name": "TSV to CSV",
    "description": "Tab-separated to comma-separated, with correct quoting",
    "category": "data",
    "alsoIn": [],
    "impl": "csv-convert",
    "preset": {
      "mode": "convert",
      "from": "tsv",
      "to": "csv"
    },
    "accepts": [
      "csv",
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
      "tsv to csv",
      "tab to comma",
      "convert tsv"
    ],
    "isNew": false
  },
  {
    "id": "csv-to-tsv",
    "name": "CSV to TSV",
    "description": "Comma-separated to tab-separated",
    "category": "data",
    "alsoIn": [],
    "impl": "csv-convert",
    "preset": {
      "mode": "convert",
      "to": "tsv"
    },
    "accepts": [
      "csv"
    ],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "csv to tsv",
      "comma to tab",
      "excel paste"
    ],
    "isNew": false
  },
  {
    "id": "csv-delimiter-converter",
    "name": "CSV Delimiter Converter",
    "description": "Switch between comma, semicolon, tab and pipe",
    "category": "data",
    "alsoIn": [],
    "impl": "csv-convert",
    "preset": {
      "mode": "convert"
    },
    "accepts": [
      "csv"
    ],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "delimiter",
      "semicolon csv",
      "pipe delimited",
      "change separator"
    ],
    "isNew": false
  },
  {
    "id": "csv-validator",
    "name": "CSV Validator",
    "description": "Find ragged rows, duplicate headers and parse errors",
    "category": "data",
    "alsoIn": [],
    "impl": "csv-convert",
    "preset": {
      "mode": "validate"
    },
    "accepts": [
      "csv"
    ],
    "multiple": false,
    "featured": false,
    "action": true,
    "priority": 50,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "csv validator",
      "validate csv",
      "csv lint",
      "check csv"
    ],
    "isNew": false
  },
  {
    "id": "csv-formatter",
    "name": "CSV Formatter",
    "description": "Normalize quoting, trim cells and fix line endings",
    "category": "data",
    "alsoIn": [],
    "impl": "csv-convert",
    "preset": {
      "mode": "convert"
    },
    "accepts": [
      "csv"
    ],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "csv formatter",
      "format csv",
      "clean csv quoting"
    ],
    "isNew": false
  },
  {
    "id": "statistics-calculator",
    "name": "Statistics Calculator",
    "description": "Mean, median, mode, standard deviation, percentiles and outliers",
    "category": "data",
    "alsoIn": [
      "utilities"
    ],
    "impl": "statistics-calculator",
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
      "csv-analyzer",
      "average-calculator",
      "csv-chart"
    ],
    "keywords": [
      "statistics",
      "mean",
      "median",
      "mode",
      "standard deviation",
      "variance",
      "percentile",
      "quartile"
    ],
    "isNew": false
  },
  {
    "id": "standard-deviation",
    "name": "Standard Deviation Calculator",
    "description": "Sample and population standard deviation and variance",
    "category": "data",
    "alsoIn": [],
    "impl": "statistics-calculator",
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
      "standard deviation",
      "stdev",
      "variance",
      "sigma"
    ],
    "isNew": false
  },
  {
    "id": "percentile-calculator",
    "name": "Percentile Calculator",
    "description": "Quartiles, IQR and P10–P99",
    "category": "data",
    "alsoIn": [],
    "impl": "statistics-calculator",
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
      "percentile",
      "quartile",
      "iqr",
      "p90",
      "p95"
    ],
    "isNew": false
  }
];

export const TOOL_MAP: Record<string, ToolMetadata> = Object.fromEntries(
  CATEGORY_TOOLS.map((t) => [t.id, t])
);
