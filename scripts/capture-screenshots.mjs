// Capture evidence screenshots of the documentation site.
// Usage: node scripts/capture-screenshots.mjs  (expects a server on DOCS_URL
// or http://localhost:4174 — `npm run preview` or the dev server).
import { chromium } from '@playwright/test'
import { mkdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const BASE = process.env.DOCS_URL ?? 'http://localhost:4174'
const outDir = fileURLToPath(new URL('../screenshots/', import.meta.url))
mkdirSync(outDir, { recursive: true })

const shots = [
  // [filename, path, width, height, fullPage, openSearch, openDrawer]
  // Paths include the '/documents/' base (GitHub Pages project-site path).
  ['home-desktop.png', '/documents/#/', 1440, 900, false, false, false],
  ['doc-page-desktop.png', '/documents/#/core-concepts/estate-scanner', 1440, 900, true, false, false],
  ['doc-page-toc.png', '/documents/#/get-started/migration-workflow', 1600, 1000, false, false, false],
  ['search-open.png', '/documents/#/get-started/welcome', 1440, 900, false, true, false],
  ['home-mobile.png', '/documents/#/', 390, 844, false, false, false],
  ['drawer-mobile.png', '/documents/#/get-started/welcome', 390, 844, false, false, true],
]

const browser = await chromium.launch()
try {
  for (const [name, path, width, height, fullPage, openSearch, openDrawer] of shots) {
    const page = await browser.newPage({ viewport: { width, height } })
    await page.goto(BASE + path, { waitUntil: 'networkidle' })
    await page.waitForTimeout(400)
    if (openSearch) {
      await page.keyboard.press('/')
      await page.getByTestId('search-input').fill('scan')
      await page.waitForTimeout(300)
    }
    if (openDrawer) {
      await page.locator('.nav-burger').click()
      await page.waitForTimeout(450)
    }
    await page.screenshot({ path: outDir + name, fullPage })
    console.log('captured', name)
    await page.close()
  }
  console.log('Screenshots written to', outDir)
} finally {
  await browser.close()
}
