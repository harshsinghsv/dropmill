<div align="center">

<a href="https://dropmill.cv"><img src="public/dropmill-d.svg" width="76" alt="Dropmill logo"></a>

# Dropmill

**Every file job, in one tab. Do it yourself, or let your AI do it.**

567 tools for video, PDF, images, audio, design, data and code.<br>They run on your computer. No upload.

### [Open Dropmill →](https://dropmill.cv)

[Watch the film](#the-film) · [What it does](#what-it-does) · [Connect your AI](#connect-your-ai) · [Privacy](#privacy) · [Development](#development)

<br>

<a id="the-film"></a>
<a href="https://cdn.jsdelivr.net/gh/harshsinghsv/dropmill@f68c53c/launch-film/dropmill-film-silent.mp4"><img src="docs/readme/dropmill-film.webp" width="960" alt="Silent launch film: Dropmill's tools for images, PDF, design and more, then the same PDF merge done by hand and by an AI"></a>

<sub>Silent highlights. <a href="https://cdn.jsdelivr.net/gh/harshsinghsv/dropmill@f68c53c/launch-film/dropmill-film-silent.mp4">Watch the full 85-second film</a>.</sub>

</div>

<br>

## Why

Compress a video. Sign a PDF. Cut out a background. Pick a palette.

That is usually four websites, a few pop-ups and a sign-up, and each one wants your file. Ask an AI instead and it often writes a new script for a job it did yesterday.

Dropmill puts the tools in one place, for you and for your AI.

## Same tools. Your way.

<img src="docs/readme/same-tools-your-way.webp" alt="The same three PDFs merged on the Dropmill website and by an AI app">

| You | Your AI |
| --- | --- |
| Open [dropmill.cv](https://dropmill.cv) and drop in a file. Dropmill suggests tools that fit it. | Ask in plain words: *"Merge these and number the pages."* |
| All **567** tools, in your browser. | **171** tools it can run itself. For the rest, it gives you a link. |
| Nothing to install. | One command to connect. |

## What it does

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/readme/app-dark.webp">
  <img src="docs/readme/app-light.webp" alt="The Dropmill toolbox, with a drop area, quick launch and tool categories">
</picture>

| Category | Tools | For example |
| --- | ---: | --- |
| **Developer** | 93 | Regex tester, diff checker, JWT decoder, hash generator |
| **Images** | 87 | Photo editor, compressor, background remover, passport photos |
| **Utilities** | 80 | QR codes, unit converters, calculators, time zones |
| **PDF** | 62 | Merge, split, sign, redact, compress, reorder pages |
| **Text** | 61 | Markdown editor, LaTeX editor, word counter, text cleaner |
| **Media** | 41 | Trim and compress video, video to GIF, screen recorder, audio joiner |
| **Design** | 34 | Palettes, gradients, contrast checker, type scale, SVG optimizer |
| **Data** | 25 | CSV studio, JSON studio, charts, duplicate finder |
| **Business** | 25 | Invoices, receipts, quotes, résumé builder, margin calculator |
| **Security** | 20 | Passwords, file encryption, 2FA codes, SSH keys |
| **Social** | 17 | Post images, YouTube thumbnails, thread splitter |
| **Files** | 12 | ZIP creator, batch rename, duplicate file finder |
| **AI Studio** | 5 | Offline text recognition, voice dictation, image upscaler |
| **Diagrams** | 3 | Mermaid flowcharts, whiteboard, database diagrams |
| **Sharing** | 2 | Direct device-to-device file sharing, shareable tool links |

<sub>Each tool is counted once here. The app also lists some tools under a second category, so its numbers can be higher.</sub>

Press <kbd>Ctrl</kbd> <kbd>K</kbd> (<kbd>⌘</kbd> <kbd>K</kbd> on a Mac) to find any tool, or chain several into a **pipeline**.

## Connect your AI

Works with **Claude**, **Codex**, **Grok Build** (formerly Cursor) and **Antigravity**. You need [Node.js](https://nodejs.org) 20 or newer.

**Claude Code**

```bash
claude mcp add --scope user dropmill -- npx -y https://dropmill.cv/dropmill-mcp.tgz
```

On Windows, put `cmd /c` before `npx`.

<details>
<summary><b>Claude Desktop, Grok Build and Antigravity</b></summary>
<br>

Add this to the app's MCP settings file:

```json
{
  "mcpServers": {
    "dropmill": {
      "command": "npx",
      "args": ["-y", "https://dropmill.cv/dropmill-mcp.tgz"]
    }
  }
}
```

| App | Where |
| --- | --- |
| Claude Desktop | Settings → Developer → Edit Config, then restart Claude |
| Grok Build (desktop) | `~/.cursor/mcp.json` |
| Antigravity | Manage MCP Servers → View raw config |

If the app cannot start `npx` on Windows, use `"command": "cmd"` and `"args": ["/c", "npx", "-y", "https://dropmill.cv/dropmill-mcp.tgz"]`.

</details>

<details>
<summary><b>Codex</b></summary>
<br>

Add this to `~/.codex/config.toml`:

```toml
[mcp_servers.dropmill]
command = "npx"
args = ["-y", "https://dropmill.cv/dropmill-mcp.tgz"]
startup_timeout_sec = 90
```

On Windows, use `command = "cmd"` and put `"/c", "npx"` at the start of `args`.

</details>

<details>
<summary><b>Try it without an AI app</b></summary>
<br>

```bash
npx -y https://dropmill.cv/dropmill-mcp.tgz --cli search "merge pdf"
npx -y https://dropmill.cv/dropmill-mcp.tgz --cli run hash-generator "hello"
```

</details>

Then ask for something:

> Make this photo smaller than 200 KB.
>
> Merge these three PDFs and number the pages.
>
> Turn this CSV into JSON.

Your AI sees three small tools instead of 567: `dropmill_search` finds the right one, `dropmill_run` runs it, and `dropmill_pipe` chains several. More in the [plugin guide](plugin/README.md).

## Privacy

- **Your files are not uploaded** to do a job. The tools run in your browser or, through your AI, on your own computer.
- **Using an AI app?** That app can read what the tools return, and its own privacy rules apply.
- **Some tools need the internet by nature**, such as sending a file straight to another device.
- **Going offline?** Open **Offline & privacy** in the app to save the voice and text recognition files first.

## Development

```bash
npm ci
npm run dev
```

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the app locally |
| `npm run typecheck` | Check the types |
| `npm run build` | Build the site and pack the AI connection |
| `npm run preview` | Serve the build locally |
| `npm run test:mcp` | Test the tools AI apps can run |
| `npm run test:web` | Test the web app |

```text
src/          the web app
  tools/      the tools, by category
  engines/    the code that does the work
mcp/          the server AI apps connect to
plugin/       setup guide for AI apps
tests/        tests for the web app and the AI connection
launch-film/  the launch film
```

Built with React, TypeScript, Vite, pdf-lib, PDF.js, Tesseract and Transformers.js.

## License

Dropmill's own code is released under the [MIT License](LICENSE).

Third-party parts keep their own terms: the speech and text recognition files ([notice](public/local-engine/NOTICE.txt)), the interface components in `src/registry/antuikit`, and the logos and product names of other companies.

<details>
<summary>About the commit dates</summary>
<br>

The October and November 2026 author dates are reconstructed milestones from a single workspace snapshot imported on December 20, 2026. These commits group files by feature and may not build independently. Git committer dates record when the import was performed.

</details>

<br>

<div align="center">

**[dropmill.cv](https://dropmill.cv)**

The toolbox for you and your AI.

</div>
