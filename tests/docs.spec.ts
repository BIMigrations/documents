import { expect, test } from '@playwright/test'

// Canonical page registry — mirrors src/lib/content.ts SECTION_ORDER.
const GET_STARTED: [string, string][] = [
  ['welcome', 'Welcome to BI Migrations'],
  ['introduction', 'Introduction to the platform'],
  ['quickstart', 'Quickstart'],
  ['account-and-organisation', 'Account creation and organisation setup'],
  ['understanding-journeys', 'Understanding migration journeys'],
  ['team-onboarding', 'Team member onboarding and organisation access'],
  ['migration-workflow', 'Overview of the migration workflow'],
]
const CORE_CONCEPTS: [string, string][] = [
  ['organisations-and-team', 'Organisations and team members'],
  ['multiple-journeys', 'Migration journeys and multiple migrations'],
  ['source-and-destination-platforms', 'Source and destination platforms'],
  ['stages-and-progress', 'Migration stages and progress tracking'],
  ['estate-scanner', 'Estate Scanner and scan management'],
  ['design-and-specifications', 'Migration design and specifications'],
  ['quotations', 'Base and Validated quotations'],
  ['nda-and-confidentiality', 'NDA and confidentiality'],
  ['staff-and-customer', 'Staff and customer responsibilities'],
]
const ALL: [string, string, string][] = [
  ...GET_STARTED.map(([slug, title]) => ['get-started', slug, title] as [string, string, string]),
  ...CORE_CONCEPTS.map(([slug, title]) => ['core-concepts', slug, title] as [string, string, string]),
]
const CRAWL_ROOTS: string[] = ['/', ...ALL.map(([section, slug]) => `/${section}/${slug}`)]

/** Wait until the app has mounted (effects attached) before synthetic keys. */
async function waitAppReady(page: import('@playwright/test').Page) {
  await expect(page.locator('.topnav')).toBeVisible()
  await page.waitForTimeout(250)
}

test('home renders hero and both section card groups', async ({ page }) => {
  await page.goto('/documents/#/')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('BI Migrations Documentation')
  await expect(page.getByRole('heading', { name: 'Get started', exact: true })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Core concepts', exact: true })).toBeVisible()
  await expect(page.locator('.home-card')).toHaveCount(16)
  await expect(page.locator('.btn-primary', { hasText: 'Get started' })).toBeVisible()
})

test('top navigation routes to every section', async ({ page }) => {
  await page.goto('/documents/#/')
  const cases: [string, string][] = [['Documentation', 'Welcome to BI Migrations']]
  for (const [label, heading] of cases) {
    await page.goto('/documents/#/')
    await page.click(`.topnav-links a:has-text("${label}")`)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(heading)
  }
})

test('brand mark returns to the documentation home', async ({ page }) => {
  await page.goto('/documents/#/core-concepts/quotations')
  await page.click('.brand')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('BI Migrations Documentation')
})

test('brand mark is the dashboard cube with token-driven faces', async ({ page }) => {
  await page.goto('/documents/#/')
  // Three polygon faces (the dashboard Logo component's cube), not the old
  // invented teal bar-chart square.
  const faces = page.locator('.brand-mark polygon')
  await expect(faces).toHaveCount(3)
  await expect(faces.nth(1)).toHaveAttribute('fill', 'var(--provenance-source)')
  await expect(faces.nth(2)).toHaveAttribute('fill', 'var(--provenance-target)')
  // The tab favicon references the cache-busted brand-mark asset.
  await expect(page.locator('link[rel="icon"]')).toHaveAttribute('href', /favicon\.svg\?v=2$/)
})

test('removed placeholder routes show not found', async ({ page }) => {
  for (const path of ['/api-reference', '/knowledge-base', '/changelog']) {
    await page.goto(`/documents/#${path}`)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Page not found')
  }
})

for (const [section, slug, title] of ALL) {
  test(`deep link renders ${section}/${slug}`, async ({ page }) => {
    await page.goto(`/documents/#/${section}/${slug}`)
    await expect(page.locator('.doc-title')).toHaveText(title)
    await expect(page.locator('.doc-lede')).toBeVisible()
    await expect(page.locator('.md p').first()).toBeVisible()
    await expect(page.locator('.md h2').first()).toBeVisible()
    await expect(page.getByTestId('on-this-page')).toBeVisible()
  })
}

test('unknown route shows not found with a way back', async ({ page }) => {
  await page.goto('/documents/#/no/such/page')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Page not found')
  await page.click('text=Go to the documentation')
  await expect(page.locator('.doc-title')).toHaveText('Welcome to BI Migrations')
})

test('sidebar navigates to all sixteen pages', async ({ page }) => {
  test.setTimeout(90_000)
  await page.goto('/documents/#/get-started/welcome')
  for (const [section, slug, title] of ALL) {
    // Scope to the nav groups: the mobile-only top links (hidden on desktop)
    // share the "Documentation" href and would match first.
    await page.click(`.sidebar .nav-group a[href="#/${section}/${slug}"]`)
    await expect(page.locator('.doc-title')).toHaveText(title)
  }
})

test('prev/next pager follows the canonical order', async ({ page }) => {
  await page.goto('/documents/#/get-started/welcome')
  await expect(page.locator('.pager-card.prev')).toHaveCount(0)
  await page.click('.pager-card.next')
  await expect(page.locator('.doc-title')).toHaveText('Introduction to the platform')
  await page.click('.pager-card.prev')
  await expect(page.locator('.doc-title')).toHaveText('Welcome to BI Migrations')
})

test('on-this-page anchor scrolls its heading into view', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/documents/#/core-concepts/estate-scanner')
  const toc = page.getByTestId('on-this-page')
  await expect(toc).toBeVisible()
  await toc.locator('a', { hasText: 'What the send step shows' }).click()
  const heading = page.locator('h2', { hasText: 'What the send step shows' })
  await expect(heading).toBeVisible()
  await expect
    .poll(async () => (await heading.boundingBox())?.y ?? 99999, { timeout: 5_000 })
    .toBeLessThan(400)
})

test('callouts and tables render on content pages', async ({ page }) => {
  await page.goto('/documents/#/get-started/understanding-journeys')
  await expect(page.locator('.md table')).toHaveCount(1)
  await expect(page.locator('.md th', { hasText: 'Step' })).toBeVisible()
  await page.goto('/documents/#/core-concepts/quotations')
  await expect(page.locator('.callout', { hasText: 'Important' })).toBeVisible()
  await page.goto('/documents/#/get-started/quickstart')
  await expect(page.locator('.callout', { hasText: 'Note' }).first()).toBeVisible()
  await expect(page.locator('.callout', { hasText: 'Tip' }).first()).toBeVisible()
})

test('search opens with /, finds results and navigates', async ({ page }) => {
  await page.goto('/documents/#/get-started/welcome')
  await waitAppReady(page)
  await page.keyboard.press('/')
  const dialog = page.getByTestId('search-dialog')
  await expect(dialog).toBeVisible()
  await page.getByTestId('search-input').fill('validated')
  const hits = page.getByTestId('search-hit')
  await expect(hits.first()).toBeVisible()
  await expect(dialog.locator('.search-hit-title', { hasText: 'Base and Validated quotations' }).first()).toBeVisible()
  await hits.first().click()
  await expect(page.getByTestId('search-dialog')).toHaveCount(0)
  await expect(page.locator('.doc-title')).toHaveText('Base and Validated quotations')
})

test('search shows a no-results state and closes on Escape', async ({ page }) => {
  await page.goto('/documents/#/')
  await page.getByTestId('search-open').click()
  await page.getByTestId('search-input').fill('zzzzqqqqx')
  await expect(page.getByTestId('search-no-results')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.getByTestId('search-dialog')).toHaveCount(0)
})

test('search keyboard navigation: arrow down then Enter navigates', async ({ page }) => {
  await page.goto('/documents/#/')
  await waitAppReady(page)
  await page.keyboard.press('/')
  await page.getByTestId('search-input').fill('estate scanner')
  await expect(page.getByTestId('search-hit').first()).toBeVisible()
  await page.keyboard.press('ArrowDown')
  await page.keyboard.press('Enter')
  await expect(page.getByTestId('search-dialog')).toHaveCount(0)
  await expect(page.locator('.doc-title')).toBeVisible()
})

test('search hit with a heading deep-links to that section', async ({ page }) => {
  await page.goto('/documents/#/')
  await waitAppReady(page)
  await page.keyboard.press('/')
  await page.getByTestId('search-input').fill('pairing code')
  const hits = page.getByTestId('search-hit')
  await expect(hits.first()).toBeVisible()
  const withHeading = hits.filter({ has: page.locator('.search-hit-heading') }).first()
  await withHeading.click()
  await expect(page).toHaveURL(/\?h=/)
  const h = new URL(page.url()).hash.split('?h=')[1] ?? ''
  expect(h).not.toBe('')
  const target = page.locator(`#${h}`)
  await expect
    .poll(async () => (await target.boundingBox())?.y ?? 99999, { timeout: 5_000 })
    .toBeLessThan(500)
})

test('every internal link on every page resolves to a real page', async ({ page }) => {
  const broken: string[] = []
  for (const root of CRAWL_ROOTS) {
    await page.goto(`/documents/#${root}`)
    const hrefs = await page
      .locator('a[href^="#/"]')
      .evaluateAll((els) =>
        els.map((e) => (e as HTMLAnchorElement).getAttribute('href') ?? ''),
      )
    for (const href of [...new Set(hrefs.filter(Boolean))]) {
      await page.goto(`/documents/${href}`)
      const notFound = await page.getByText('Page not found').count()
      if (notFound > 0) broken.push(`${root} -> ${href}`)
    }
  }
  expect(broken, `broken internal links: ${broken.join('; ')}`).toEqual([])
})

test('desktop layout shows sidebar, content and on-this-page', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/documents/#/core-concepts/quotations')
  await expect(page.locator('.sidebar')).toBeVisible()
  await expect(page.getByTestId('on-this-page')).toBeVisible()
  await expect(page.locator('.nav-burger')).toBeHidden()
})

test('mobile layout uses the drawer and has no horizontal overflow', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/documents/#/get-started/welcome')
  await expect(page.locator('.nav-burger')).toBeVisible()
  await expect(page.getByTestId('on-this-page')).toBeHidden()
  // Drawer starts off-canvas.
  let box = await page.locator('.sidebar').boundingBox()
  expect(box?.x ?? 0).toBeLessThan(0)
  await page.locator('.nav-burger').click()
  await page.waitForTimeout(350)
  box = await page.locator('.sidebar').boundingBox()
  expect(box?.x ?? 999).toBeGreaterThanOrEqual(0)
  await expect(page.locator('.sidebar-toplinks')).toBeVisible()
  await page.click('.sidebar a[href="#/core-concepts/quotations"]')
  await expect(page.locator('.doc-title')).toHaveText('Base and Validated quotations')
  await page.waitForTimeout(350)
  box = await page.locator('.sidebar').boundingBox()
  expect(box?.x ?? 0).toBeLessThan(0)
  const scrollWidth = await page.evaluate(() => document.scrollingElement?.scrollWidth ?? 0)
  expect(scrollWidth).toBeLessThanOrEqual(391)
})
