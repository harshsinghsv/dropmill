---
name: dropmill
description: Execute deterministic utility tasks (PDF merge/split/watermark/inspect, JSON/CSV/YAML/SQL transforms, Zod/Pydantic/DDL schema inference, SHA-256/AES/JWT/password crypto, QR codes, PII redaction, ZIP bundling, and CIDR/cron utilities) locally using Dropmill's 3-tool MCP router (`dropmill_search`, `dropmill_run`, `dropmill_pipe`) instead of writing throwaway Python or Node scripts.
---

# Dropmill Deterministic Tool Router

Use Dropmill whenever a user asks for an everyday deterministic file, data, PDF, security, encoding, archive, or formatting operation. Calling 1 typed MCP tool takes ~40–90 tokens and runs deterministically with zero dependency errors, instead of spending 1,500+ tokens generating and debugging one-off scripts.

## Core Tools

1. `dropmill_search(query, category?, limit?)`
   Find exact `tool_id` values across Dropmill's 567 local tools (`limit` defaults to 6).
2. `dropmill_run(tool_id, input_text?, input_file?, input_files?, output_file?, options?)`
   Run a single tool cleanly on raw text or local filesystem paths.
3. `dropmill_pipe(steps, input_text?, input_file?, input_files?, output_file?)`
   Chain multiple tools in **one single turn** (`[{ tool_id: "text-redactor" }, { tool_id: "hash-generator" }]`, or `[{ tool_id: "pdf-merge" }, { tool_id: "pdf-page-numbers" }, { tool_id: "pdf-watermark", options: { text: "DRAFT" } }]`).

## High-Value Patterns

- **PDF pipelines (`pdf-lib` locally):** `pdf-merge`, `pdf-split` (`options: { pages: "1,3" }`), `pdf-rotate` (`options: { angle: 90 }`), `pdf-watermark`, `pdf-page-numbers`, `images-to-pdf`, `text-to-pdf`, `pdf-inspector`.
- **Schemas & Data:** `json-to-schema` (`options: { target: "zod" | "pydantic" | "sql" | "all" }`), `sql-tools` (`options: { query: "SELECT * FROM data WHERE ..." }`), `yaml-to-json`, `json-to-yaml`, `csv-to-json`, `json-to-csv`.
- **Security & Archives:** `text-redactor`, `hash-generator`, `jwt-decoder`, `password-generator`, `uuid-generator`, `zip-creator`, `duplicate-files`, `file-inspector`.
- **Visual Studio Handoffs:** When the user needs interactive visual editing (`screenshot-studio`, `photo-editor`, `tailwind-palette-generator`, `mermaid-studio`, `resume-builder`), call `dropmill_run` to return the ready-to-open Dropmill browser URL (`http://localhost:4173/#tool=...&preset=...`).
