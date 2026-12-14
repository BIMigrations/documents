import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Documentation site for BI Migrations. Hash routing keeps deep links working
// on any static host without server configuration.
export default defineConfig({
  plugins: [react()],
  base: './',
  server: { port: 4173, strictPort: false },
  preview: { port: 4174, strictPort: false },
})
