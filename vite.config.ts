import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"

export default defineConfig({
  root: "ui",
  plugins: [react()],
  build: {
    outDir: "../public",
    emptyOutDir: true,
  },
  server: {
    proxy: {
      "/balance": "http://localhost:3000",
      "/event": "http://localhost:3000",
      "/reset": "http://localhost:3000",
    },
  },
})
