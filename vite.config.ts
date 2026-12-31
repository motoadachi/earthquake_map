import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  // Relative asset paths, so dist/ works from any folder on any static host.
  base: './',
  plugins: [react()],
  // MapLibre's worker is an ES module.
  worker: { format: 'es' },
  // The map library is about 1 MB on its own; don't warn about it on every build.
  build: { chunkSizeWarningLimit: 1500 },
})
