import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Documentation site for BI Migrations. Hash routing keeps deep links working
// on any static host without server configuration.
//
// base must match the GitHub Pages project-site path
// (https://bimigrations.github.io/documents/) so built asset URLs resolve;
// local dev/preview serve the app under /documents/ as well, mirroring prod.
export default defineConfig({
  plugins: [react()],
  base: '/documents/',
  server: { port: 4173, strictPort: false },
  preview: { port: 4174, strictPort: false },
})
