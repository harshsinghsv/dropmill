import { resolve } from "node:path";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { packServer } from "./mcp/pack.mjs";

export default defineConfig({
  server: { port: 5173, strictPort: false },
  plugins: [
    tailwindcss(),
    react(),
    {
      name: "dropmill-mcp-download",
      generateBundle() {
        this.emitFile({ type: "asset", fileName: "dropmill-mcp.tgz", source: packServer() });
      },
    },
  ],
  resolve: {
    alias: [{ find: "@", replacement: resolve(import.meta.dirname, "src") }],
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          const p = id.replace(/\\/g, "/");
          if (p.includes("vite/preload-helper") || p.includes("commonjsHelpers")) return undefined;
          if (p.includes("/node_modules/dompurify/")) return "vendor-sanitize";
          if (p.includes("/node_modules/pdfjs-dist/")) return "vendor-pdfjs";
          if (p.includes("/node_modules/pdf-lib/")) return "vendor-pdf";
          if (p.includes("/node_modules/tesseract")) return "vendor-ocr";
          if (p.includes("/node_modules/katex/")) return "vendor-katex";
          if (p.includes("/node_modules/fflate/")) return "vendor-zip";
          if (p.includes("/node_modules/recharts/")) return "vendor-charts";
          if (p.includes("/node_modules/antd/") || p.includes("@ant-design")) return "vendor-antd";
          if (p.includes("/node_modules/react/") || p.includes("/node_modules/react-dom/") || p.includes("/node_modules/motion/")) {
            return "vendor-react";
          }
          return undefined;
        },
      },
    },
  },
});
