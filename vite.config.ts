import { resolve } from "node:path";
import { crx } from "@crxjs/vite-plugin";
import preact from "@preact/preset-vite";
import { defineConfig } from "vite";
import manifest from "./manifest.config";

export default defineConfig({
  plugins: [preact(), crx({ manifest })],
  build: {
    target: "esnext",
    minify: false,
    sourcemap: true,
    rollupOptions: {
      input: {
        switcher: resolve(__dirname, "src/switcher/index.html"),
      },
    },
  },
  server: { port: 5173, strictPort: true, hmr: { port: 5173 } },
});
