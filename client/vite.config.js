import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // If 5173 is busy, stop with an error instead of silently using another port
  // (the backend only allows requests from http://localhost:5173)
  server: { port: 5173, strictPort: true },
});
