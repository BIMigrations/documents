import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Documentation site for BI Migrations. Hash routing keeps deep links working
// on any static host without server configuration.
//
// The site is served from its own domain (https://docs.bimigrations.com,
// CNAME file) at the root path, so no base prefix is needed; local
// dev/preview also serve the app at the root, mirroring prod.
export default defineConfig({
  plugins: [react()],
  base: '/',
  server: { port: 4173, strictPort: false },
  preview: { port: 4174, strictPort: false },
})
