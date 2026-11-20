import type { CategoryInfo, ToolMetadata } from "@/engines/types";

export const CATEGORY_INFO: CategoryInfo = {
  "id": "developer",
  "name": "Developer",
  "title": "Developer tools",
  "description": "Formatters, encoders, decoders, generators and references.",
  "accent": "indigo"
};

export const CATEGORY_TOOLS: ToolMetadata[] = [
  {
    "id": "regex-tester",
    "name": "Regex Tester",
    "description": "Live matching, capture groups and replace",
    "category": "developer",
    "alsoIn": [],
    "impl": "regex-tester",
    "preset": null,
    "accepts": [
      "text"
    ],
    "multiple": false,
    "featured": true,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "regex",
      "regexp",
      "regular expression",
      "match",
      "replace",
      "pattern",
      "test"
    ],
    "isNew": false
  },
  {
    "id": "regex-library",
    "name": "Regex Patterns",
    "description": "Ready-made patterns for emails, URLs, dates and more",
    "category": "developer",
    "alsoIn": [],
    "impl": "regex-tester",
    "preset": {
      "library": true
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
      "regex generator",
      "common patterns",
      "email regex",
      "url regex",
      "phone regex",
      "cheatsheet"
    ],
    "isNew": false
  },
  {
    "id": "diff-checker",
    "name": "Diff Checker",
    "description": "Compare text, JSON or code side by side",
    "category": "developer",
    "alsoIn": [],
    "impl": "diff-checker",
    "preset": null,
    "accepts": [
      "text",
      "json",
      "markdown",
      "sql",
      "csv"
    ],
    "multiple": true,
    "featured": true,
    "action": true,
    "priority": 30,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "diff",
      "compare",
      "difference",
      "changes",
      "code",
      "merge"
    ],
    "isNew": false
  },
  {
    "id": "jwt-decoder",
    "name": "JWT Decoder",
    "description": "Decode header and claims, verify HMAC signatures",
    "category": "developer",
    "alsoIn": [
      "security"
    ],
    "impl": "jwt-decoder",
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
      "jwt",
      "token",
      "decode",
      "json web token",
      "bearer",
      "claims",
      "verify"
    ],
    "isNew": false
  },
  {
    "id": "base64",
    "name": "Base64 Encoder",
    "description": "Encode text or files as Base64 and data URLs",
    "category": "developer",
    "alsoIn": [
      "security"
    ],
    "impl": "base64",
    "preset": {
      "dir": "encode"
    },
    "accepts": [
      "any"
    ],
    "multiple": false,
    "featured": false,
    "action": true,
    "priority": 10,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "base64",
      "encode",
      "data url",
      "btoa"
    ],
    "isNew": false
  },
  {
    "id": "base64-decode",
    "name": "Base64 Decoder",
    "description": "Decode Base64 back to text or a file",
    "category": "developer",
    "alsoIn": [],
    "impl": "base64",
    "preset": {
      "dir": "decode"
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
      "base64 decode",
      "atob",
      "decode",
      "data url to file"
    ],
    "isNew": false
  },
  {
    "id": "url-encoder",
    "name": "URL Encoder",
    "description": "Percent-encode text and parse query strings",
    "category": "developer",
    "alsoIn": [],
    "impl": "url-encoder",
    "preset": {
      "dir": "encode"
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
      "url encode",
      "percent encoding",
      "encodeURIComponent",
      "query string",
      "uri"
    ],
    "isNew": false
  },
  {
    "id": "url-decoder",
    "name": "URL Decoder",
    "description": "Decode percent-encoded URLs and parameters",
    "category": "developer",
    "alsoIn": [],
    "impl": "url-encoder",
    "preset": {
      "dir": "decode"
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
      "url decode",
      "decodeURIComponent",
      "unescape",
      "query params"
    ],
    "isNew": false
  },
  {
    "id": "html-entities",
    "name": "HTML Encoder",
    "description": "Escape text as HTML entities",
    "category": "developer",
    "alsoIn": [],
    "impl": "html-entities",
    "preset": {
      "dir": "encode"
    },
    "accepts": [
      "text",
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
      "html encode",
      "escape",
      "entities",
      "&amp;",
      "sanitize"
    ],
    "isNew": false
  },
  {
    "id": "html-decode",
    "name": "HTML Decoder",
    "description": "Turn &amp; and &#x27; back into characters",
    "category": "developer",
    "alsoIn": [],
    "impl": "html-entities",
    "preset": {
      "dir": "decode"
    },
    "accepts": [
      "text",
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
      "html decode",
      "unescape",
      "entities"
    ],
    "isNew": false
  },
  {
    "id": "hash-generator",
    "name": "Hash Generator",
    "description": "SHA-1, SHA-256, SHA-384, SHA-512 and HMAC",
    "category": "developer",
    "alsoIn": [
      "security"
    ],
    "impl": "hash-generator",
    "preset": null,
    "accepts": [
      "any"
    ],
    "multiple": false,
    "featured": false,
    "action": true,
    "priority": 20,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "hash",
      "sha",
      "sha256",
      "sha512",
      "checksum",
      "digest",
      "hmac",
      "integrity"
    ],
    "isNew": false
  },
  {
    "id": "uuid-generator",
    "name": "UUID Generator",
    "description": "Generate UUID v4 and time-ordered v7 IDs",
    "category": "developer",
    "alsoIn": [
      "security"
    ],
    "impl": "uuid-generator",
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
      "uuid",
      "guid",
      "id",
      "random",
      "generate",
      "v4",
      "v7"
    ],
    "isNew": false
  },
  {
    "id": "nanoid-generator",
    "name": "Nano ID Generator",
    "description": "Short, URL-safe random IDs with custom alphabets",
    "category": "developer",
    "alsoIn": [],
    "impl": "uuid-generator",
    "preset": {
      "kind": "nanoid"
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
      "nanoid",
      "short id",
      "random id",
      "slug id",
      "url safe"
    ],
    "isNew": false
  },
  {
    "id": "timestamp-converter",
    "name": "Timestamp Converter",
    "description": "Unix time, ISO 8601 and time zones",
    "category": "developer",
    "alsoIn": [
      "utilities"
    ],
    "impl": "timestamp-converter",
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
      "timestamp",
      "unix",
      "epoch",
      "date",
      "iso",
      "time zone",
      "utc",
      "convert"
    ],
    "isNew": false
  },
  {
    "id": "sql-formatter",
    "name": "SQL Formatter",
    "description": "Format and highlight SQL for many dialects",
    "category": "developer",
    "alsoIn": [],
    "impl": "sql-formatter",
    "preset": null,
    "accepts": [
      "sql"
    ],
    "multiple": false,
    "featured": false,
    "action": true,
    "priority": 90,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "sql",
      "format",
      "beautify",
      "query",
      "postgres",
      "mysql",
      "sqlite"
    ],
    "isNew": false
  },
  {
    "id": "sql-minifier",
    "name": "SQL Minifier",
    "description": "Collapse SQL onto a single line",
    "category": "developer",
    "alsoIn": [],
    "impl": "sql-formatter",
    "preset": {
      "mode": "minify"
    },
    "accepts": [
      "sql"
    ],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "sql minify",
      "compress sql",
      "one line"
    ],
    "isNew": false
  },
  {
    "id": "yaml-formatter",
    "name": "YAML Formatter",
    "description": "Validate and format YAML, convert to JSON",
    "category": "developer",
    "alsoIn": [],
    "impl": "yaml-formatter",
    "preset": null,
    "accepts": [
      "yaml"
    ],
    "multiple": false,
    "featured": false,
    "action": true,
    "priority": 90,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "yaml",
      "yml",
      "format",
      "validate",
      "lint",
      "kubernetes",
      "docker compose"
    ],
    "isNew": false
  },
  {
    "id": "yaml-json",
    "name": "YAML ⇄ JSON",
    "description": "Convert between YAML and JSON both ways",
    "category": "developer",
    "alsoIn": [
      "data"
    ],
    "impl": "yaml-formatter",
    "preset": {
      "mode": "to-json"
    },
    "accepts": [
      "yaml",
      "json"
    ],
    "multiple": false,
    "featured": false,
    "action": true,
    "priority": 40,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "yaml to json",
      "json to yaml",
      "convert"
    ],
    "isNew": false
  },
  {
    "id": "xml-formatter",
    "name": "XML Formatter",
    "description": "Pretty-print, minify and validate XML",
    "category": "developer",
    "alsoIn": [],
    "impl": "xml-formatter",
    "preset": null,
    "accepts": [
      "xml"
    ],
    "multiple": false,
    "featured": false,
    "action": true,
    "priority": 90,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "xml",
      "format",
      "pretty print",
      "beautify",
      "minify",
      "sitemap",
      "rss"
    ],
    "isNew": false
  },
  {
    "id": "xml-validator",
    "name": "XML Validator",
    "description": "Check that XML is well-formed",
    "category": "developer",
    "alsoIn": [],
    "impl": "xml-formatter",
    "preset": {
      "mode": "validate"
    },
    "accepts": [
      "xml"
    ],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "xml validator",
      "well-formed",
      "lint",
      "parse error"
    ],
    "isNew": false
  },
  {
    "id": "cron-helper",
    "name": "Cron Expression Helper",
    "description": "Explain cron schedules and preview next runs",
    "category": "developer",
    "alsoIn": [],
    "impl": "cron-helper",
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
      "cron",
      "crontab",
      "schedule",
      "expression",
      "next run",
      "every minute"
    ],
    "isNew": false
  },
  {
    "id": "http-status",
    "name": "HTTP Status Codes",
    "description": "Every status code with meaning and usage",
    "category": "developer",
    "alsoIn": [],
    "impl": "http-status",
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
      "http status",
      "404",
      "500",
      "status code",
      "response",
      "reference"
    ],
    "isNew": false
  },
  {
    "id": "mime-lookup",
    "name": "MIME Type Lookup",
    "description": "Find the MIME type for an extension, or the reverse",
    "category": "developer",
    "alsoIn": [
      "files"
    ],
    "impl": "mime-lookup",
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
      "mime",
      "content type",
      "media type",
      "extension",
      "application/json"
    ],
    "isNew": false
  },
  {
    "id": "user-agent",
    "name": "User-Agent Inspector",
    "description": "Parse browser, engine, OS and device from a UA string",
    "category": "developer",
    "alsoIn": [],
    "impl": "user-agent",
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
      "user agent",
      "ua",
      "browser",
      "parse",
      "device",
      "os"
    ],
    "isNew": false
  },
  {
    "id": "browser-info",
    "name": "Browser Info",
    "description": "Screen, features and capabilities of this browser",
    "category": "developer",
    "alsoIn": [],
    "impl": "browser-info",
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
      "browser info",
      "capabilities",
      "screen size",
      "device pixel ratio",
      "webgl",
      "features",
      "what is my browser"
    ],
    "isNew": false
  },
  {
    "id": "keyboard-tester",
    "name": "Keyboard Inspector",
    "description": "See key, code and modifiers for any keypress, plus app shortcuts",
    "category": "developer",
    "alsoIn": [],
    "impl": "keyboard-tester",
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
      "keyboard",
      "keycode",
      "event.key",
      "event.code",
      "shortcuts",
      "keyboard shortcut reference"
    ],
    "isNew": false
  },
  {
    "id": "hex-encoder",
    "name": "Hex Encoder",
    "description": "Text to hexadecimal UTF-8 bytes",
    "category": "developer",
    "alsoIn": [],
    "impl": "encoding-converter",
    "preset": {
      "codec": "hex",
      "dir": "encode"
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
      "hex",
      "hexadecimal",
      "encode",
      "bytes",
      "text to hex"
    ],
    "isNew": false
  },
  {
    "id": "hex-decoder",
    "name": "Hex Decoder",
    "description": "Hexadecimal bytes back to text",
    "category": "developer",
    "alsoIn": [],
    "impl": "encoding-converter",
    "preset": {
      "codec": "hex",
      "dir": "decode"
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
      "hex",
      "decode",
      "hex to text",
      "0x"
    ],
    "isNew": false
  },
  {
    "id": "binary-converter",
    "name": "Text ⇄ Binary",
    "description": "Text to 8-bit binary and back",
    "category": "developer",
    "alsoIn": [],
    "impl": "encoding-converter",
    "preset": {
      "codec": "binary",
      "dir": "encode"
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
      "binary",
      "text to binary",
      "bits",
      "01"
    ],
    "isNew": false
  },
  {
    "id": "ascii-converter",
    "name": "Text ⇄ ASCII Codes",
    "description": "Characters to decimal byte values and back",
    "category": "developer",
    "alsoIn": [],
    "impl": "encoding-converter",
    "preset": {
      "codec": "decimal",
      "dir": "encode"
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
      "ascii",
      "ascii codes",
      "char codes",
      "decimal",
      "bytes"
    ],
    "isNew": false
  },
  {
    "id": "octal-converter",
    "name": "Text ⇄ Octal",
    "description": "Characters to octal byte values",
    "category": "developer",
    "alsoIn": [],
    "impl": "encoding-converter",
    "preset": {
      "codec": "octal",
      "dir": "encode"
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
      "octal",
      "base 8"
    ],
    "isNew": false
  },
  {
    "id": "unicode-converter",
    "name": "Unicode Escape Converter",
    "description": "Text ⇄ \\u escapes, code points and back",
    "category": "developer",
    "alsoIn": [],
    "impl": "encoding-converter",
    "preset": {
      "codec": "unicode-escape",
      "dir": "encode"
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
      "unicode",
      "escape",
      "\\u",
      "code point",
      "utf-16",
      "emoji"
    ],
    "isNew": false
  },
  {
    "id": "code-point-converter",
    "name": "Text ⇄ Unicode Code Points",
    "description": "U+0041 notation for every character",
    "category": "developer",
    "alsoIn": [],
    "impl": "encoding-converter",
    "preset": {
      "codec": "codepoints",
      "dir": "encode"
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
      "code point",
      "U+",
      "unicode"
    ],
    "isNew": false
  },
  {
    "id": "base32-encoder",
    "name": "Base32 Encode / Decode",
    "description": "RFC 4648 Base32 (used by TOTP secrets)",
    "category": "developer",
    "alsoIn": [],
    "impl": "encoding-converter",
    "preset": {
      "codec": "base32",
      "dir": "encode"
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
      "base32",
      "rfc4648",
      "totp",
      "2fa secret"
    ],
    "isNew": false
  },
  {
    "id": "rot13",
    "name": "ROT13",
    "description": "The classic letter-rotation cipher",
    "category": "developer",
    "alsoIn": [],
    "impl": "encoding-converter",
    "preset": {
      "codec": "rot13",
      "dir": "encode"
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
      "rot13",
      "caesar",
      "cipher",
      "spoiler"
    ],
    "isNew": false
  },
  {
    "id": "morse-code",
    "name": "Morse Code Translator",
    "description": "Text ⇄ Morse code",
    "category": "developer",
    "alsoIn": [],
    "impl": "encoding-converter",
    "preset": {
      "codec": "morse",
      "dir": "encode"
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
      "morse",
      "morse code",
      "dots dashes",
      "telegraph"
    ],
    "isNew": false
  },
  {
    "id": "unicode-inspector",
    "name": "Unicode Character Inspector",
    "description": "Code point, UTF-8/16 bytes and type of every character",
    "category": "developer",
    "alsoIn": [
      "text"
    ],
    "impl": "encoding-converter",
    "preset": {
      "mode": "inspect"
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
      "unicode",
      "character",
      "inspect",
      "invisible",
      "utf-8 bytes",
      "emoji",
      "code point"
    ],
    "isNew": false
  },
  {
    "id": "json-minifier",
    "name": "JSON Minifier",
    "description": "Remove whitespace and see the size saved",
    "category": "developer",
    "alsoIn": [
      "data"
    ],
    "impl": "json-transform",
    "preset": {
      "op": "minify"
    },
    "accepts": [
      "json"
    ],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [
      "json-formatter",
      "json-validator",
      "json-studio"
    ],
    "keywords": [
      "json",
      "minify",
      "compress json",
      "compact"
    ],
    "isNew": false
  },
  {
    "id": "json-sort-keys",
    "name": "JSON Sort Keys",
    "description": "Alphabetize keys at every level",
    "category": "developer",
    "alsoIn": [
      "data"
    ],
    "impl": "json-transform",
    "preset": {
      "op": "sort"
    },
    "accepts": [
      "json"
    ],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [
      "json-formatter",
      "json-validator",
      "json-studio"
    ],
    "keywords": [
      "json",
      "sort keys",
      "order",
      "canonical"
    ],
    "isNew": false
  },
  {
    "id": "json-flatten",
    "name": "JSON Flatten",
    "description": "Nested objects to dot-path keys",
    "category": "developer",
    "alsoIn": [
      "data"
    ],
    "impl": "json-transform",
    "preset": {
      "op": "flatten"
    },
    "accepts": [
      "json"
    ],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [
      "json-formatter",
      "json-validator",
      "json-studio"
    ],
    "keywords": [
      "json",
      "flatten",
      "dot notation",
      "paths"
    ],
    "isNew": false
  },
  {
    "id": "json-unflatten",
    "name": "JSON Unflatten",
    "description": "Dot-path keys back to nested JSON",
    "category": "developer",
    "alsoIn": [
      "data"
    ],
    "impl": "json-transform",
    "preset": {
      "op": "unflatten"
    },
    "accepts": [
      "json"
    ],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [
      "json-formatter",
      "json-validator",
      "json-studio"
    ],
    "keywords": [
      "json",
      "unflatten",
      "nest",
      "expand"
    ],
    "isNew": false
  },
  {
    "id": "json-escape",
    "name": "JSON Escape",
    "description": "Turn text into a JSON string literal",
    "category": "developer",
    "alsoIn": [
      "data"
    ],
    "impl": "json-transform",
    "preset": {
      "op": "escape"
    },
    "accepts": [
      "json"
    ],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [
      "json-formatter",
      "json-validator",
      "json-studio"
    ],
    "keywords": [
      "json",
      "escape",
      "string",
      "quotes",
      "stringify"
    ],
    "isNew": false
  },
  {
    "id": "json-unescape",
    "name": "JSON Unescape",
    "description": "Turn a JSON string literal back into text",
    "category": "developer",
    "alsoIn": [
      "data"
    ],
    "impl": "json-transform",
    "preset": {
      "op": "unescape"
    },
    "accepts": [
      "json"
    ],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [
      "json-formatter",
      "json-validator",
      "json-studio"
    ],
    "keywords": [
      "json",
      "unescape",
      "parse string",
      "\\n"
    ],
    "isNew": false
  },
  {
    "id": "json-path",
    "name": "JSONPath Tester",
    "description": "Query JSON with $.store.book[*].title and filters",
    "category": "developer",
    "alsoIn": [
      "data"
    ],
    "impl": "json-transform",
    "preset": {
      "op": "path"
    },
    "accepts": [
      "json"
    ],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [
      "json-formatter",
      "json-validator",
      "json-studio"
    ],
    "keywords": [
      "jsonpath",
      "json path",
      "query",
      "filter",
      "jq"
    ],
    "isNew": false
  },
  {
    "id": "json-to-typescript",
    "name": "JSON to TypeScript",
    "description": "Generate interfaces from a JSON sample",
    "category": "developer",
    "alsoIn": [
      "data"
    ],
    "impl": "json-transform",
    "preset": {
      "op": "typescript"
    },
    "accepts": [
      "json"
    ],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [
      "json-formatter",
      "json-validator",
      "json-studio"
    ],
    "keywords": [
      "json to typescript",
      "interface",
      "types",
      "ts",
      "codegen"
    ],
    "isNew": false
  },
  {
    "id": "url-parser",
    "name": "URL Parser",
    "description": "Break a URL into protocol, host, path, query and fragment",
    "category": "developer",
    "alsoIn": [],
    "impl": "url-tools",
    "preset": {
      "mode": "parse"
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
    "related": [
      "url-cleaner",
      "query-string-builder",
      "url-encoder"
    ],
    "keywords": [
      "url parser",
      "parse url",
      "query string",
      "url components",
      "host"
    ],
    "isNew": false
  },
  {
    "id": "url-cleaner",
    "name": "URL Cleaner",
    "description": "Strip utm_, fbclid, gclid and other tracking from links",
    "category": "developer",
    "alsoIn": [
      "security",
      "social"
    ],
    "impl": "url-tools",
    "preset": {
      "mode": "clean"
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
      "clean url",
      "remove tracking",
      "utm remover",
      "fbclid",
      "gclid",
      "tracking parameters"
    ],
    "isNew": false
  },
  {
    "id": "utm-cleaner",
    "name": "UTM Cleaner",
    "description": "Remove UTM campaign parameters from a link",
    "category": "developer",
    "alsoIn": [],
    "impl": "url-tools",
    "preset": {
      "mode": "clean"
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
      "utm cleaner",
      "remove utm",
      "strip utm"
    ],
    "isNew": false
  },
  {
    "id": "query-string-builder",
    "name": "Query String Builder",
    "description": "Build properly encoded ?key=value strings",
    "category": "developer",
    "alsoIn": [],
    "impl": "url-tools",
    "preset": {
      "mode": "query"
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
      "query string",
      "build url",
      "url params",
      "search params",
      "encode"
    ],
    "isNew": false
  },
  {
    "id": "query-string-parser",
    "name": "Query String Parser",
    "description": "See every parameter in a URL, decoded",
    "category": "developer",
    "alsoIn": [],
    "impl": "url-tools",
    "preset": {
      "mode": "parse"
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
      "query string parser",
      "parse query",
      "url params"
    ],
    "isNew": false
  },
  {
    "id": "utm-builder",
    "name": "UTM Link Builder",
    "description": "Campaign URLs with utm_source, medium and campaign",
    "category": "developer",
    "alsoIn": [
      "business",
      "social"
    ],
    "impl": "url-tools",
    "preset": {
      "mode": "utm"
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
      "utm builder",
      "campaign url",
      "utm generator",
      "google analytics",
      "tracking link"
    ],
    "isNew": false
  },
  {
    "id": "http-client",
    "name": "HTTP Client",
    "description": "Send GET, POST, PUT, PATCH and DELETE requests from your browser",
    "category": "developer",
    "alsoIn": [],
    "impl": "http-client",
    "preset": null,
    "accepts": [],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [
      "curl-converter",
      "http-status",
      "http-headers-reference",
      "json-formatter"
    ],
    "keywords": [
      "http client",
      "api client",
      "rest client",
      "postman",
      "request",
      "fetch",
      "curl"
    ],
    "isNew": false
  },
  {
    "id": "curl-converter",
    "name": "cURL Converter",
    "description": "Turn a cURL command into fetch, Axios, Python, Go or PHP",
    "category": "developer",
    "alsoIn": [],
    "impl": "http-client",
    "preset": {
      "tab": "code",
      "mode": "import"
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
      "curl to fetch",
      "curl converter",
      "curl to python",
      "convert curl",
      "curl"
    ],
    "isNew": false
  },
  {
    "id": "curl-generator",
    "name": "cURL Generator",
    "description": "Build a cURL command from a request form",
    "category": "developer",
    "alsoIn": [],
    "impl": "http-client",
    "preset": {
      "tab": "code",
      "target": "curl"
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
      "curl generator",
      "curl command",
      "build curl"
    ],
    "isNew": false
  },
  {
    "id": "fetch-generator",
    "name": "fetch() Code Generator",
    "description": "JavaScript fetch code for any request",
    "category": "developer",
    "alsoIn": [],
    "impl": "http-client",
    "preset": {
      "tab": "code",
      "target": "fetch"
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
      "fetch generator",
      "javascript fetch",
      "fetch code"
    ],
    "isNew": false
  },
  {
    "id": "axios-generator",
    "name": "Axios Code Generator",
    "description": "Axios request code for any request",
    "category": "developer",
    "alsoIn": [],
    "impl": "http-client",
    "preset": {
      "tab": "code",
      "target": "axios"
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
      "axios",
      "axios generator",
      "axios code"
    ],
    "isNew": false
  },
  {
    "id": "httpie-generator",
    "name": "HTTPie Command Generator",
    "description": "HTTPie commands for any request",
    "category": "developer",
    "alsoIn": [],
    "impl": "http-client",
    "preset": {
      "tab": "code",
      "target": "httpie"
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
      "httpie",
      "http command"
    ],
    "isNew": false
  },
  {
    "id": "http-headers-reference",
    "name": "HTTP Headers Reference",
    "description": "What every common request and response header does",
    "category": "developer",
    "alsoIn": [],
    "impl": "reference",
    "preset": {
      "set": "http-headers"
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
      "http headers",
      "headers reference",
      "cors headers",
      "cache-control",
      "security headers"
    ],
    "isNew": false
  },
  {
    "id": "git-commands",
    "name": "Git Command Reference",
    "description": "Everyday git commands, with undo recipes",
    "category": "developer",
    "alsoIn": [],
    "impl": "reference",
    "preset": {
      "set": "git"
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
      "git commands",
      "git cheatsheet",
      "git reference",
      "undo commit",
      "git stash"
    ],
    "isNew": false
  },
  {
    "id": "ascii-table",
    "name": "ASCII Table",
    "description": "All 128 ASCII characters with decimal, hex, octal and binary",
    "category": "developer",
    "alsoIn": [],
    "impl": "reference",
    "preset": {
      "set": "ascii"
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
      "ascii table",
      "ascii codes",
      "character codes",
      "control characters"
    ],
    "isNew": false
  },
  {
    "id": "gitignore-generator",
    "name": "Gitignore Generator",
    "description": "Combine templates for Node, Python, Go, Rust, Next.js, IDEs and OSes",
    "category": "developer",
    "alsoIn": [],
    "impl": "git-tools",
    "preset": {
      "mode": "gitignore"
    },
    "accepts": [],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [
      "conventional-commit",
      "git-commands",
      "semver-calculator"
    ],
    "keywords": [
      ".gitignore",
      "gitignore generator",
      "gitignore template",
      "ignore files"
    ],
    "isNew": false
  },
  {
    "id": "conventional-commit",
    "name": "Conventional Commit Builder",
    "description": "Well-formed commit messages with type, scope and breaking changes",
    "category": "developer",
    "alsoIn": [],
    "impl": "git-tools",
    "preset": {
      "mode": "commit"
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
      "conventional commits",
      "commit message",
      "git commit",
      "changelog",
      "semantic commit"
    ],
    "isNew": false
  },
  {
    "id": "git-branch-name",
    "name": "Git Branch Name Generator",
    "description": "Clean branch names from a ticket and description",
    "category": "developer",
    "alsoIn": [],
    "impl": "git-tools",
    "preset": {
      "mode": "branch"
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
      "branch name",
      "git branch",
      "feature branch"
    ],
    "isNew": false
  },
  {
    "id": "semver-calculator",
    "name": "SemVer Calculator",
    "description": "Parse, compare and bump versions; check npm ranges",
    "category": "developer",
    "alsoIn": [],
    "impl": "git-tools",
    "preset": {
      "mode": "semver"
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
      "semver",
      "semantic version",
      "version bump",
      "npm range",
      "caret",
      "tilde"
    ],
    "isNew": false
  },
  {
    "id": "semver-parser",
    "name": "SemVer Parser",
    "description": "Major, minor, patch, pre-release and build parts",
    "category": "developer",
    "alsoIn": [],
    "impl": "git-tools",
    "preset": {
      "mode": "semver"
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
      "semver parser",
      "parse version"
    ],
    "isNew": false
  },
  {
    "id": "github-url-parser",
    "name": "GitHub URL Parser",
    "description": "Owner, repo, branch and path, plus raw, clone and ZIP links",
    "category": "developer",
    "alsoIn": [],
    "impl": "git-tools",
    "preset": {
      "mode": "github"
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
      "github url",
      "raw github",
      "clone url",
      "github link"
    ],
    "isNew": false
  },
  {
    "id": "csv-to-sql",
    "name": "CSV to SQL INSERT",
    "description": "INSERT statements (and CREATE TABLE) from CSV",
    "category": "developer",
    "alsoIn": [
      "data"
    ],
    "impl": "sql-tools",
    "preset": {
      "mode": "insert",
      "from": "csv"
    },
    "accepts": [
      "csv"
    ],
    "multiple": false,
    "featured": false,
    "action": true,
    "priority": 20,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "csv to sql",
      "sql insert",
      "insert statements",
      "import csv"
    ],
    "isNew": false
  },
  {
    "id": "json-to-sql",
    "name": "JSON to SQL INSERT",
    "description": "INSERT statements from an array of JSON objects",
    "category": "developer",
    "alsoIn": [
      "data"
    ],
    "impl": "sql-tools",
    "preset": {
      "mode": "insert",
      "from": "json"
    },
    "accepts": [
      "json"
    ],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "json to sql",
      "sql insert from json"
    ],
    "isNew": false
  },
  {
    "id": "sql-insert-generator",
    "name": "SQL INSERT Generator",
    "description": "Batch INSERTs for PostgreSQL, MySQL, SQLite and SQL Server",
    "category": "developer",
    "alsoIn": [],
    "impl": "sql-tools",
    "preset": {
      "mode": "insert"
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
      "sql insert",
      "insert generator",
      "bulk insert"
    ],
    "isNew": false
  },
  {
    "id": "sql-in-clause",
    "name": "SQL IN Clause Generator",
    "description": "Turn a list of values into IN (…)",
    "category": "developer",
    "alsoIn": [],
    "impl": "sql-tools",
    "preset": {
      "mode": "in"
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
      "sql in",
      "in clause",
      "where in",
      "list to sql"
    ],
    "isNew": false
  },
  {
    "id": "mock-data-generator",
    "name": "Mock Data Generator",
    "description": "Synthetic users, orders and more, JSON, CSV, SQL or TypeScript",
    "category": "developer",
    "alsoIn": [
      "data"
    ],
    "impl": "mock-data",
    "preset": null,
    "accepts": [],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [
      "json-to-typescript",
      "csv-to-sql",
      "uuid-generator"
    ],
    "keywords": [
      "mock data",
      "fake data",
      "test data",
      "dummy data",
      "seed data",
      "faker"
    ],
    "isNew": false
  },
  {
    "id": "mock-json",
    "name": "Mock JSON Generator",
    "description": "Synthetic JSON records from a schema",
    "category": "developer",
    "alsoIn": [],
    "impl": "mock-data",
    "preset": {
      "format": "json"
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
      "mock json",
      "fake json",
      "json generator"
    ],
    "isNew": false
  },
  {
    "id": "mock-csv",
    "name": "Mock CSV Generator",
    "description": "Synthetic CSV datasets from a schema",
    "category": "developer",
    "alsoIn": [
      "data"
    ],
    "impl": "mock-data",
    "preset": {
      "format": "csv"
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
      "mock csv",
      "fake csv",
      "sample csv"
    ],
    "isNew": false
  },
  {
    "id": "html-formatter",
    "name": "HTML Formatter",
    "description": "Beautify HTML with consistent indentation",
    "category": "developer",
    "alsoIn": [],
    "impl": "code-format",
    "preset": {
      "lang": "html",
      "op": "format"
    },
    "accepts": [
      "html"
    ],
    "multiple": false,
    "featured": false,
    "action": true,
    "priority": 30,
    "multiPriority": null,
    "hint": null,
    "related": [],
    "keywords": [
      "html formatter",
      "beautify html",
      "html prettify",
      "indent html"
    ],
    "isNew": false
  },
  {
    "id": "html-minifier",
    "name": "HTML Minifier",
    "description": "Remove whitespace and comments from HTML",
    "category": "developer",
    "alsoIn": [],
    "impl": "code-format",
    "preset": {
      "lang": "html",
      "op": "minify"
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
      "html minifier",
      "minify html",
      "compress html"
    ],
    "isNew": false
  },
  {
    "id": "css-formatter",
    "name": "CSS Formatter",
    "description": "Beautify CSS rules and media queries",
    "category": "developer",
    "alsoIn": [
      "design"
    ],
    "impl": "code-format",
    "preset": {
      "lang": "css",
      "op": "format"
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
      "css formatter",
      "beautify css",
      "css prettify"
    ],
    "isNew": false
  },
  {
    "id": "css-minifier",
    "name": "CSS Minifier",
    "description": "Smaller CSS with strings and comments handled safely",
    "category": "developer",
    "alsoIn": [],
    "impl": "code-format",
    "preset": {
      "lang": "css",
      "op": "minify"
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
      "css minifier",
      "minify css",
      "compress css"
    ],
    "isNew": false
  },
  {
    "id": "html-playground",
    "name": "HTML / CSS / JS Playground",
    "description": "Write code and see it run in a locked-down sandbox",
    "category": "developer",
    "alsoIn": [],
    "impl": "code-playground",
    "preset": {
      "focus": "html"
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
      "playground",
      "html playground",
      "codepen",
      "jsfiddle",
      "sandbox",
      "live preview"
    ],
    "isNew": false
  },
  {
    "id": "css-playground",
    "name": "CSS Playground",
    "description": "Try CSS against live HTML",
    "category": "developer",
    "alsoIn": [
      "design"
    ],
    "impl": "code-playground",
    "preset": {
      "focus": "css"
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
      "css playground",
      "css sandbox"
    ],
    "isNew": false
  },
  {
    "id": "javascript-playground",
    "name": "JavaScript Playground",
    "description": "Run JavaScript with a console, no network access",
    "category": "developer",
    "alsoIn": [],
    "impl": "code-playground",
    "preset": {
      "focus": "js"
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
      "javascript playground",
      "js console",
      "run javascript"
    ],
    "isNew": false
  },
  {
    "id": "regex-escape",
    "name": "Regex Escape",
    "description": "Escape special characters so text matches literally",
    "category": "developer",
    "alsoIn": [],
    "impl": "regex-tools",
    "preset": {
      "mode": "escape"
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
      "regex escape",
      "escape regex",
      "literal regex"
    ],
    "isNew": false
  },
  {
    "id": "regex-splitter",
    "name": "Regex Splitter",
    "description": "Split text on a regular expression",
    "category": "developer",
    "alsoIn": [],
    "impl": "regex-tools",
    "preset": {
      "mode": "split"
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
      "regex split",
      "split text",
      "split by regex"
    ],
    "isNew": false
  },
  {
    "id": "regex-match-extractor",
    "name": "Regex Match Extractor",
    "description": "Pull every match or capture group into a list",
    "category": "developer",
    "alsoIn": [],
    "impl": "regex-tools",
    "preset": {
      "mode": "extract"
    },
    "accepts": [],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [
      "regex-tester",
      "regex-library",
      "regex-splitter"
    ],
    "keywords": [
      "regex extract",
      "match extractor",
      "capture groups",
      "extract matches"
    ],
    "isNew": false
  },
  {
    "id": "jwt-generator",
    "name": "JWT Generator / Signer",
    "description": "Sign JWTs with HS256, RS256, PS256, ES256 or EdDSA",
    "category": "developer",
    "alsoIn": [
      "security"
    ],
    "impl": "jwt-generator",
    "preset": null,
    "accepts": [],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [
      "jwt-decoder",
      "key-pair-generator"
    ],
    "keywords": [
      "jwt generator",
      "sign jwt",
      "create jwt",
      "jwt encoder",
      "hs256",
      "rs256",
      "jws",
      "token generator"
    ],
    "isNew": false
  },
  {
    "id": "subnet-calculator",
    "name": "Subnet / CIDR Calculator",
    "description": "Network, broadcast, host range and mask for any IPv4 CIDR",
    "category": "developer",
    "alsoIn": [],
    "impl": "network-tools",
    "preset": {
      "mode": "subnet"
    },
    "accepts": [],
    "multiple": false,
    "featured": false,
    "action": false,
    "priority": null,
    "multiPriority": null,
    "hint": null,
    "related": [
      "cidr-splitter",
      "ip-range-to-cidr",
      "ipv6-calculator",
      "ip-converter"
    ],
    "keywords": [
      "subnet calculator",
      "cidr",
      "netmask",
      "ip range",
      "broadcast address",
      "subnetting",
      "ipv4",
      "wildcard mask"
    ],
    "isNew": false
  },
  {
    "id": "cidr-splitter",
    "name": "Subnet Splitter",
    "description": "Divide a network into equal smaller subnets",
    "category": "developer",
    "alsoIn": [],
    "impl": "network-tools",
    "preset": {
      "mode": "split"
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
      "split subnet",
      "vlsm",
      "divide network",
      "subnetting",
      "cidr split"
    ],
    "isNew": false
  },
  {
    "id": "ip-range-to-cidr",
    "name": "IP Range to CIDR",
    "description": "The smallest set of CIDR blocks covering a range",
    "category": "developer",
    "alsoIn": [],
    "impl": "network-tools",
    "preset": {
      "mode": "range"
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
      "ip range to cidr",
      "range to subnet",
      "cidr list",
      "firewall rules"
    ],
    "isNew": false
  },
  {
    "id": "ipv6-calculator",
    "name": "IPv6 Calculator",
    "description": "Compress, expand and analyse IPv6 addresses and prefixes",
    "category": "developer",
    "alsoIn": [],
    "impl": "network-tools",
    "preset": {
      "mode": "ipv6"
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
      "ipv6",
      "ipv6 compress",
      "expand ipv6",
      "ipv6 subnet",
      "ip6.arpa",
      "link local"
    ],
    "isNew": false
  },
  {
    "id": "ip-converter",
    "name": "IP Address Converter",
    "description": "IPv4 as integer, hex, binary and IPv4-mapped IPv6",
    "category": "developer",
    "alsoIn": [],
    "impl": "network-tools",
    "preset": {
      "mode": "convert"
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
      "ip to decimal",
      "ip to integer",
      "ip to hex",
      "ip to binary",
      "int to ip"
    ],
    "isNew": false
  },
  {
    "id": "chmod-calculator",
    "name": "chmod Calculator",
    "description": "Unix permissions: checkboxes, octal, symbolic and umask",
    "category": "developer",
    "alsoIn": [],
    "impl": "chmod-calculator",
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
      "chmod",
      "file permissions",
      "755",
      "644",
      "rwx",
      "unix permissions",
      "umask",
      "linux permissions"
    ],
    "isNew": false
  },
  {
    "id": "code-to-image",
    "name": "Code to Image",
    "description": "Beautiful highlighted code screenshots for slides and posts",
    "category": "developer",
    "alsoIn": [
      "design",
      "social"
    ],
    "impl": "code-to-image",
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
      "code screenshot",
      "code to image",
      "carbon",
      "code snippet image",
      "ray.so",
      "share code",
      "syntax highlight image"
    ],
    "isNew": false
  },
  {
    "id": "json-to-schema",
    "name": "JSON to Zod / Pydantic / SQL",
    "description": "Infer Zod schemas, TypeScript types, Python Pydantic models, and SQL DDL from JSON",
    "category": "developer",
    "alsoIn": [
      "data"
    ],
    "impl": "json-to-schema",
    "preset": null,
    "accepts": [
      "json",
      "text"
    ],
    "multiple": false,
    "featured": true,
    "action": true,
    "priority": 99,
    "multiPriority": null,
    "hint": "Supports Zod, Pydantic v2, and PostgreSQL CREATE TABLE",
    "related": [
      "json-formatter",
      "sql-formatter"
    ],
    "keywords": [
      "json",
      "zod",
      "pydantic",
      "sql",
      "schema",
      "ddl",
      "typescript",
      "types"
    ],
    "isNew": true
  },
  {
    "id": "og-meta-generator",
    "name": "SEO, Open Graph & Sitemap Studio",
    "description": "Preview Google/X/LinkedIn social cards and generate meta tags, robots.txt, and sitemap.xml",
    "category": "developer",
    "alsoIn": [
      "social"
    ],
    "impl": "og-meta-generator",
    "preset": null,
    "accepts": [
      "html",
      "text"
    ],
    "multiple": false,
    "featured": true,
    "action": true,
    "priority": 97,
    "multiPriority": null,
    "hint": "Zero-setup SEO meta + sitemap bundle generator",
    "related": [
      "html-formatter",
      "social-character-counter"
    ],
    "keywords": [
      "seo",
      "og",
      "opengraph",
      "meta",
      "twitter",
      "robots",
      "sitemap",
      "social"
    ],
    "isNew": true
  }
];

export const TOOL_MAP: Record<string, ToolMetadata> = Object.fromEntries(
  CATEGORY_TOOLS.map((t) => [t.id, t])
);
