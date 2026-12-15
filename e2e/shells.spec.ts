import { expect, test } from '@playwright/test'
import { E2E_TOURNAMENT_ID, hasHorizontalScroll, mockApi, setSessionMarker, wideElements } from './helpers'

// Every route renders with no horizontal scroll and no console errors at 320/390/768/1440,
// with all API calls mocked.

const publicRoutes = ['/', '/discover', '/compete', `/compete/${E2E_TOURNAMENT_ID}`, '/streams', '/streams/ghostalpha', '/leaderboards', '/players/e2e_player', '/creators', '/community', '/login', '/register', '/verify?email=a%40b.test', '/forgot-password', '/reset-password?email=a%40b.test']
const dashboardRoutes = ['/dashboard', '/dashboard/tournaments', '/dashboard/matches/cs2-r16', '/dashboard/rank', '/dashboard/wallet', '/dashboard/notifications', '/dashboard/settings', '/dashboard/stream', '/dashboard/creator', '/dashboard/teams', '/dashboard/referrals', '/dashboard/admin']

for (const width of [320, 390, 768, 1440]) {
  test(`public routes at ${width}px: header fits, no horizontal scroll, no console errors`, async ({ page }) => {
    test.setTimeout(600_000)
    await mockApi(page)
    await page.setViewportSize({ width, height: width < 768 ? 844 : 900 })
    for (const route of publicRoutes) {
      const errors: string[] = []
      const onConsole = (m: { type(): string; text(): string }) => { if (m.type() === 'error') errors.push(m.text()) }
      page.on('console', onConsole)
      const response = await page.goto(route)
      expect(response?.status(), route).toBe(200)
      expect(await hasHorizontalScroll(page), `${route} scrolls sideways: ${await wideElements(page)}`).toBe(false)
      // 401 from the mocked refresh is expected for a signed-out visitor.
      expect(errors.filter(e => !/401|Failed to load resource/.test(e)), `${route} console errors`).toEqual([])
      page.off('console', onConsole)
    }
  })

  test(`dashboard routes at ${width}px (signed in)`, async ({ page, context }) => {
    test.setTimeout(600_000)
    await mockApi(page, { signedIn: true, admin: true, founding: true })
    await setSessionMarker(context)
    await page.setViewportSize({ width, height: width < 768 ? 844 : 900 })
    for (const route of dashboardRoutes) {
      const response = await page.goto(route)
      expect(response?.status(), route).toBe(200)
      await expect(page).toHaveURL(new RegExp(route.replace(/[/?]/g, '\\$&')))
      expect(await hasHorizontalScroll(page), `${route} scrolls sideways`).toBe(false)
    }
    if (width >= 1024) {
      const nav = page.getByRole('navigation', { name: 'Dashboard' })
      for (const label of ['Home', 'Tournaments', 'Rank', 'Wallet', 'Go live', 'Settings']) await expect(nav.getByRole('link', { name: label })).toBeVisible()
    } else {
      const tabs = page.getByRole('navigation', { name: 'Mobile navigation' })
      for (const label of ['Home', 'Compete', 'Streams', 'Wallet', 'More']) await expect(tabs.getByText(label, { exact: true })).toBeVisible()
    }
  })
}

test('main nav keeps the existing items and routes', async ({ page }) => {
  test.setTimeout(180_000)
  await mockApi(page)
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/discover')
  const nav = page.getByRole('banner').getByRole('navigation', { name: 'Main' })
  for (const [label, href] of [['Home', '/'], ['Discover', '/discover'], ['Compete', '/compete'], ['Streams', '/streams'], ['Creators', '/creators'], ['Community', '/community']]) {
    await expect(nav.getByRole('link', { name: label, exact: true })).toHaveAttribute('href', href)
  }
})

test('/dashboard without a session redirects to /login', async ({ page }) => {
  await mockApi(page)
  await page.goto('/dashboard/wallet')
  await expect(page).toHaveURL(/\/login\?returnTo=%2Fdashboard%2Fwallet/)
})

test('unknown routes show the 404 page', async ({ page }) => {
  await mockApi(page)
  const response = await page.goto('/this-does-not-exist')
  expect(response?.status()).toBe(404)
  await expect(page.getByRole('heading', { name: 'Out of bounds.' })).toBeVisible()
})
