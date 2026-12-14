import { expect, test } from '@playwright/test'

// Theme system ported from the BI Migrations dashboard: light | dark | system,
// persisted under the shared "bi-migrations-theme" key, applied via the
// [data-theme="dark"] attribute on <html>, with a pre-paint bootstrap
// (public/theme-init.js). Playwright's default colorScheme is "light", so
// "system" resolves to light in these tests.

test('toggle sits in the top nav and the default is system (light, nothing stored)', async ({
  page,
}) => {
  await page.goto('/documents/#/')
  const toggle = page.getByTestId('theme-toggle')
  await expect(toggle).toBeVisible()
  await expect(page.locator('html')).not.toHaveAttribute('data-theme', 'dark')
  await expect(toggle).toHaveAttribute(
    'aria-label',
    'Theme: auto (follows system). Switch to light',
  )
  // The system default is a non-choice: the storage key must stay unset.
  const stored = await page.evaluate(() => localStorage.getItem('bi-migrations-theme'))
  expect(stored).toBeNull()
})

test('cycling applies dark (attribute + palette) and persists across reload', async ({
  page,
}) => {
  await page.goto('/documents/#/')
  const toggle = page.getByTestId('theme-toggle')
  await toggle.click() // system -> light
  await expect(page.locator('html')).not.toHaveAttribute('data-theme', 'dark')
  await expect(toggle).toHaveAttribute('aria-label', /Switch to dark/)
  await toggle.click() // light -> dark
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await expect(toggle).toHaveAttribute('aria-label', /Switch to auto/)
  // The dark palette is actually on screen: canvas = ink-950 #05070A.
  await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(5, 7, 10)')
  // The choice is persisted under the shared key.
  expect(await page.evaluate(() => localStorage.getItem('bi-migrations-theme'))).toBe('dark')
  // Reload: the pre-paint bootstrap re-applies dark before first paint.
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(5, 7, 10)')
  await expect(page.locator('.topnav')).toBeVisible()
})

test('cycling back to system clears the attribute and stores the explicit choice', async ({
  page,
}) => {
  await page.goto('/documents/#/')
  const toggle = page.getByTestId('theme-toggle')
  await toggle.click() // system -> light
  await toggle.click() // light -> dark
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await toggle.click() // dark -> system
  await expect(page.locator('html')).not.toHaveAttribute('data-theme', 'dark')
  // An explicit "system" pick IS stored (it must override older choices).
  expect(await page.evaluate(() => localStorage.getItem('bi-migrations-theme'))).toBe('system')
})

test('a stored dark choice themes surfaces, text and code surfaces', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('bi-migrations-theme', 'dark'))
  // understanding-journeys carries a table (th uses the code-surface token).
  await page.goto('/documents/#/get-started/understanding-journeys')
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  // Top nav = ink-950 glass; table header = ink-800 #12161D; headings = #F3F0E8.
  await expect(page.locator('.topnav')).toHaveCSS('background-color', 'rgba(5, 7, 10, 0.92)')
  await expect(page.locator('.md th').first()).toHaveCSS('background-color', 'rgb(18, 22, 29)')
  await expect(page.locator('.doc-title')).toHaveCSS('color', 'rgb(243, 240, 232)')
  // Cards use the dark surface (ink-850 #0E1217).
  await expect(page.locator('.pager-card').first()).toHaveCSS('background-color', 'rgb(14, 18, 23)')
})

test('a stored light choice renders the light palette (paper canvas)', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('bi-migrations-theme', 'light'))
  await page.goto('/documents/#/')
  await expect(page.locator('html')).not.toHaveAttribute('data-theme', 'dark')
  await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(244, 242, 236)')
  await expect(page.locator('.topnav')).toHaveCSS('background-color', 'rgba(255, 255, 255, 0.92)')
})

test('the toggle works on a content page and keeps the route', async ({ page }) => {
  await page.goto('/documents/#/get-started/quickstart')
  await expect(page.locator('.doc-title')).toHaveText('Quickstart')
  await page.getByTestId('theme-toggle').click() // system -> light
  await page.getByTestId('theme-toggle').click() // light -> dark
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await expect(page.locator('.doc-title')).toHaveText('Quickstart')
})
