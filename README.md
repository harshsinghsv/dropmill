# Dropmill

A local-first browser toolbox for documents, media, data, diagrams, and developer utilities. Live at [dropmill.cv](https://dropmill.cv).

## Development

Install dependencies with `npm ci` and start Vite with `npm run dev`.
Run `npm run typecheck` and `npm run build` to check the application.
Run `npm run test:mcp` to test the tools that AI assistants can run.
Use `npm run preview` to serve the production build locally.

The repository includes the runtime and model files for on-device voice
transcription and English OCR. Open **Offline & privacy** to save them
for offline use.

## AI connection

The build packs `mcp/` into `dropmill-mcp.tgz`, which the website serves. AI apps start it with
`npx -y https://dropmill.cv/dropmill-mcp.tgz`. See [plugin/README.md](plugin/README.md).

## Import history

The October and November 2026 author dates are reconstructed milestones
from a single workspace snapshot imported on December 20, 2026. These
commits group files by feature and may not build independently. Git
committer dates record when the import was performed.
