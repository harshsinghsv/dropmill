import { resolve } from "node:path";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  server: { port: 5173, strictPort: false },
  plugins: [tailwindcss(), react()],
  resolve: {
    alias: [{ find: "@", replacement: resolve(import.meta.dirname, "src") }],
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes("node_modules/pdfjs-dist")) return "vendor-pdfjs";
          if (id.includes("node_modules/pdf-lib")) return "vendor-pdf";
          if (id.includes("node_modules/tesseract")) return "vendor-ocr";
          if (id.includes("node_modules/mermaid")) return "vendor-mermaid";
          if (id.includes("node_modules/katex")) return "vendor-katex";
          if (id.includes("node_modules/fflate")) return "vendor-zip";
          if (id.includes("node_modules/recharts")) return "vendor-charts";
          if (id.includes("node_modules/antd") || id.includes("@ant-design")) return "vendor-antd";
          if (id.includes("node_modules/react") || id.includes("node_modules/motion")) return "vendor-react";
          return undefined;
        },
      },
    },
  },
});
