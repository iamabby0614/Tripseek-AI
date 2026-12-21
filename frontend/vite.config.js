import { defineConfig, loadEnv } from "vite";
import vue from "@vitejs/plugin-vue";
import tailwindcss from "@tailwindcss/vite";

import { startupHints } from "./build/startupHints.js";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "VITE_");
  const base = env.VITE_BASE_PATH || "/";
  return {
    base,
    plugins: [
      // Public image URLs remain URLs, including during server-rendered tests on Windows.
      vue({ template: { transformAssetUrls: { includeAbsolute: false } } }),
      tailwindcss(),
      {
        name: "tripseek-startup-hints",
        transformIndexHtml() {
          return startupHints({ apiBase: env.VITE_API_BASE_URL, base, demo: mode === "demo" || env.VITE_DATA_MODE === "demo" });
        },
      },
    ],
    server: {
      port: 5175,
      strictPort: true,
      proxy: { "/api": { target: "http://127.0.0.1:5001", changeOrigin: true } },
    },
    preview: { port: 4175, strictPort: true },
  };
});
