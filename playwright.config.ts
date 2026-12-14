import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: 'tests',
  timeout: 30_000,
  fullyParallel: true,
  retries: 0,
  reporter: [['list']],
  use: {
    baseURL: 'http://localhost:4173',
    trace: 'off',
    screenshot: 'off',
  },
  webServer: {
    command: 'npm run dev -- --port 4173 --strictPort',
    // vite.config sets base '/documents/' (GitHub Pages project path), so the
    // app is served under /documents/ — health-check that URL, not the root.
    url: 'http://localhost:4173/documents/',
    reuseExistingServer: true,
    timeout: 60_000,
  },
  projects: [
    {
      name: 'chromium',
      use: { browserName: 'chromium' },
    },
  ],
})
