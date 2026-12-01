import { expect, test } from '@playwright/test'
import { hasHorizontalScroll, mockApi } from './helpers'

const shots = process.env.E2E_SCREENSHOTS // e.g. .artifacts/final

for (const width of [320, 390, 768, 1440]) {
  test(`public header and footer at ${width}px`, async ({ page }) => {
    await mockApi(page)
    await page.setViewportSize({ width, height: width < 768 ? 844 : 900 })
    await page.goto('/discover')

    const header = page.getByRole('banner')
    await expect(header.getByRole('link', { name: /kultvibe home/i }).first()).toBeVisible()
    // Header controls must fit inside the viewport, not run into its edge.
    const join = await header.getByRole('button', { name: /join kultvibe/i }).boundingBox()
    expect(join).not.toBeNull()
    expect(join!.x + join!.width).toBeLessThanOrEqual(width - 8)
    if (width >= 1024) {
      for (const label of ['Home', 'Discover', 'Compete', 'Streams', 'Creators', 'Community']) {
        await expect(header.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: label })).toBeVisible()
      }
    }
    const footer = page.getByRole('contentinfo')
    await footer.scrollIntoViewIfNeeded()
    await expect(footer.getByRole('link', { name: 'Creators' })).toBeVisible()
    expect(await hasHorizontalScroll(page)).toBe(false)

    if (shots && (width === 390 || width === 1440)) {
      await page.evaluate(() => document.querySelector('main')?.scrollTo(0, 0))
      await header.screenshot({ path: `${shots}/public-header-${width}.png` })
      await footer.screenshot({ path: `${shots}/public-footer-${width}.png` })
      await page.screenshot({ path: `${shots}/public-discover-${width}.png` })
    }
  })

  test(`dashboard shell at ${width}px`, async ({ page }) => {
    await mockApi(page)
    await page.setViewportSize({ width, height: width < 768 ? 844 : 900 })
    await page.goto('/dashboard/wallet')

    if (width >= 1024) {
      const nav = page.getByRole('navigation', { name: 'Dashboard' })
      for (const label of ['Home', 'Tournaments', 'Rank', 'Wallet', 'Go live', 'Settings']) {
        await expect(nav.getByRole('link', { name: label })).toBeVisible()
      }
      await expect(nav.getByRole('link', { name: 'Wallet' })).toHaveAttribute('aria-current', 'page')
    } else {
      const tabs = page.getByRole('navigation', { name: 'Mobile navigation' })
      for (const label of ['Home', 'Compete', 'Streams', 'Wallet', 'More']) {
        await expect(tabs.getByText(label, { exact: true })).toBeVisible()
      }
    }
    expect(await hasHorizontalScroll(page)).toBe(false)

    if (shots && (width === 390 || width === 1440)) {
      await page.screenshot({ path: `${shots}/dashboard-shell-${width}.png` })
    }
  })
}

test('/design-system full page at 390px (screenshot)', async ({ page }) => {
  test.skip(!shots, 'screenshots only')
  await mockApi(page)
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/design-system')
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 400) { window.scrollTo(0, y); await new Promise(r => setTimeout(r, 80)) }
    window.scrollTo(0, 0)
  })
  await page.screenshot({ path: `${shots}/design-system-390.png`, fullPage: true })
})
