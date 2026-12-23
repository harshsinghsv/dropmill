---
name: dropmill
description: Execute deterministic utility tasks (PDF merge/split/watermark/inspect, JSON/CSV/YAML/SQL transforms, Zod/Pydantic/DDL schema inference, SHA-256/AES/JWT/password crypto, QR codes, PII redaction, ZIP bundling, and CIDR/cron utilities) locally using Dropmill's 3-tool MCP router (`dropmill_search`, `dropmill_run`, `dropmill_pipe`) instead of writing throwaway Python or Node scripts.
---

# Dropmill Deterministic Tool Router

Use Dropmill whenever a user asks for an everyday deterministic file, data, PDF, security, encoding, archive, or formatting operation. Calling 1 typed MCP tool takes ~40–90 tokens and runs deterministically with zero dependency errors, instead of spending 1,500+ tokens generating and debugging one-off scripts.

## Core Tools

1. `dropmill_search(query, category?, limit?)`
   Find exact `tool_id` values across Dropmill's 567 tools (`limit` defaults to 6). About 170 run here; the rest open in the browser.
2. `dropmill_run(tool_id, input_text?, input_file?, input_files?, output_file?, options?)`
   Run a single tool cleanly on raw text or local filesystem paths.
3. `dropmill_pipe(steps, input_text?, input_file?, input_files?, output_file?)`
   Chain multiple tools in **one single turn** (`[{ tool_id: "text-redactor" }, { tool_id: "hash-generator" }]`, or `[{ tool_id: "pdf-merge" }, { tool_id: "pdf-page-numbers" }, { tool_id: "pdf-watermark", options: { text: "DRAFT" } }]`).

## High-Value Patterns

- **Images:** `image-compress` (`{ quality: 75 }` or `{ target_kb: 200 }`), `image-resize` (`{ width: 1200 }` or `{ percent: 50 }`), `image-convert` (`{ format: "webp" }`), `image-crop` (`{ ratio: "1:1" }` or `{ x, y, width, height }`), `image-rotate`, `passport-photo` (`{ standard: "us", sheet: true }`, plus `zoom`, `center_x`, `center_y`), `circle-crop`, `rounded-corners`, `grayscale-image`, and social sizes such as `instagram-post-image`. Several `input_files` come back as one ZIP. Use these instead of writing an image script.
- **PDF:** `pdf-merge`, `pdf-split` / `pdf-extract` (`{ pages: "1,3-5" }`, or `{ every: 2 }` on `pdf-split` for a ZIP of parts), `pdf-delete-pages`, `pdf-rotate` (`{ angle: 90, pages: "1" }`), `pdf-page-numbers`, `pdf-watermark` (`{ text: "DRAFT" }`), `pdf-bates` (`{ prefix: "ACME-" }`), `images-to-pdf`, `text-to-pdf`, `pdf-inspector`, `pdf-protect` (`{ password }`, AES-256), `pdf-unlock` (`{ password }`), `pdf-change-password` (`{ password, new_password }`), `pdf-restrict` (`{ owner_password, block_print: true, block_copy: true, block_edit: true }`). Only unlock a file with the password the user gives you.
- **Schemas & data:** `json-to-schema` (`{ target: "zod" | "typescript" | "pydantic" | "sql" | "all" }`), `csv-studio` (`{ query: "SELECT name FROM data WHERE price > 10" }`), `yaml-json`, `csv-to-json`, `json-to-csv`, `csv-to-sql` (`{ table: "people", dialect: "mysql" }`), `json-path` (`{ path: "$.items[*].name" }`).
- **Encoding:** `base64`, `hex-encoder`, `url-encoder` and similar tools take `{ dir: "decode" }` to reverse.
- **Security & archives:** `text-redactor` (add `{ names: ["Ada"] }` to remove names), `hash-generator`, `file-hash`, `jwt-decoder`, `password-generator`, `uuid-generator`, `zip-create`, `zip-browser`, `duplicate-files`, `file-inspector`.

## Rules

- Search results say whether a tool has `runs_here: true`. Only those can be run or used in a pipeline.
- Any other tool returns text starting with `NOT RUN` and a browser link. Nothing was processed: give the user the link and say so. This includes audio, video and design tools, background removal, `screenshot-studio`, `photo-editor`, `mermaid-studio` and `resume-builder`.
- Set `output_file` whenever the result is a PDF, ZIP or PNG.
- If an option is missing or wrong, the error names the option to set. Fix it and call again.
