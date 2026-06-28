import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Dev server proxies /api/* to the Express backend so the frontend can call
// relative paths (fetch("/api/todos")) without worrying about CORS or
// hardcoding a port. In production, this app expects to be served behind
// something that proxies /api the same way (or you can set the backend's
// CORS origin and call the full backend URL directly — see frontend/README.md).
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      "/api": {
        target: "http://localhost:5000",
        changeOrigin: true,
      },
    },
  },
});
