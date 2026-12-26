import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [tailwindcss(), react()],
  server: {
    proxy: {
      "/api/cbr": {
        target: "https://www.cbr.ru",
        changeOrigin: true,
        rewrite: () => "/scripts/XML_daily.asp",
      },
    },
  },
  test: {
    environment: "node",
  },
});
