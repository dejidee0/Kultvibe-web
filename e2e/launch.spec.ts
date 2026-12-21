import { expect, test } from '@playwright/test'
import { E2E_TOURNAMENT_ID, hasHorizontalScroll, mockApi } from './helpers'

// Prompt 4: legal pages and consent, preview mode, the Founders Cup banner and the
// empty-state boards. Everything runs against the mocked API.

const widths = [320, 390, 768, 1440]

for (const doc of ['terms', 'privacy'] as const) {
  test(`/${doc} renders the document with placeholders filled and the draft note in the footer`, async ({ page }) => {
    await mockApi(page)
    for (const width of widths) {
      await page.setViewportSize({ width, height: 900 })
      await page.goto(`/${doc}`)
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
      const text = await page.locator('main').innerText()
      expect(text).not.toMatch(/\[(PUBLISH DATE|OPERATOR|REGISTERED ADDRESS)/)
      await expect(page.getByText('Draft: pending legal review')).toBeVisible()
      expect(await hasHorizontalScroll(page), `no horizontal scroll at ${width}`).toBe(false)
    }
  })
}

test('every page carries Terms · Privacy · email, and the waitlist form links the Privacy Policy', async ({ page }) => {
  await mockApi(page)
  await page.goto('/')
  const legal = page.getByRole('navigation', { name: 'Legal' }).first()
  await expect(legal.getByRole('link', { name: 'Terms' })).toHaveAttribute('href', '/terms')
  await expect(legal.getByRole('link', { name: 'Privacy' })).toHaveAttribute('href', '/privacy')
  await expect(legal.getByRole('link', { name: 'hello@kultvibe.com' })).toBeVisible()

  await page.getByRole('button', { name: 'Join the waitlist' }).first().click()
  const line = page.locator('[data-waitlist-privacy]')
  await expect(line).toContainText('By joining you agree to our Privacy Policy')
  await expect(line.getByRole('link', { name: 'Privacy Policy' })).toHaveAttribute('href', '/privacy')
})

test('registration needs the 18+ / Terms box; marketing stays optional and unticked', async ({ page }) => {
  const api = await mockApi(page)
  await page.goto('/register')
  await expect(page.getByRole('checkbox', { name: /news about tournaments/ })).not.toBeChecked()
  await page.getByLabel('Email').fill('consent@example.test')
  await page.getByLabel('Password').fill('a long passphrase')
  await page.getByRole('button', { name: 'Create account' }).click()
  await expect(page.getByText(/Tick the box to confirm you are 18 or older/)).toBeVisible()
  expect(api.registered).toHaveLength(0)
})

test('preview mode: the register page says invite-only and offers the waitlist', async ({ page }) => {
  await mockApi(page, { mode: 'Preview' })
  await page.goto('/register')
  await expect(page.getByText('Early access is invite-only right now.')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Not on the list? Join the waitlist.' })).toBeVisible()
  await page.goto('/login')
  await expect(page.getByLabel('Password')).toBeVisible()
})

test('home banner shows the featured tournament; preview sends people to the waitlist', async ({ page }) => {
  test.setTimeout(300_000)
  await mockApi(page, { featured: true, mode: 'Preview' })
  for (const width of widths) {
    await page.setViewportSize({ width, height: 900 })
    await page.goto('/')
    const banner = page.locator('[data-featured-tournament]')
    await expect(banner).toContainText('E2E Lagos Open')
    await expect(banner).toContainText('11 spots left')
    await expect(banner).toContainText('1st: ₦3,500,000')
    await expect(banner.getByRole('button', { name: 'Join the waitlist to compete' })).toBeVisible()
    expect(await hasHorizontalScroll(page), `no horizontal scroll at ${width}`).toBe(false)
  }
})

test('home banner: Register when accounts are open, hidden when nothing is featured', async ({ page }) => {
  await mockApi(page, { featured: true, mode: 'Open' })
  await page.goto('/')
  await expect(page.locator('[data-featured-tournament]').getByRole('link', { name: 'Register' })).toHaveAttribute('href', `/compete/${E2E_TOURNAMENT_ID}`)

  await page.unrouteAll({ behavior: 'ignoreErrors' })
  await mockApi(page, { featured: false })
  await page.goto('/')
  await expect(page.locator('#hero-heading')).toBeVisible()
  await expect(page.locator('[data-featured-tournament]')).toHaveCount(0)
})

test('empty boards: Founders Cup coming soon, the rank ladder and cities at zero', async ({ page }) => {
  test.setTimeout(300_000)
  await mockApi(page, { emptyBoards: true })
  for (const width of widths) {
    await page.setViewportSize({ width, height: 900 })
    await page.goto('/compete')
    await expect(page.locator('[data-founders-cup-coming]')).toContainText('Founders Cup coming soon')
    expect(await hasHorizontalScroll(page)).toBe(false)

    await page.goto('/leaderboards')
    const ladder = page.locator('[data-tier-ladder]')
    await expect(ladder).toContainText('Be the first on the board')
    await expect(ladder.locator('li')).toHaveCount(8)
    expect(await hasHorizontalScroll(page)).toBe(false)
  }
  await page.getByRole('tab', { name: 'Cities' }).click()
  for (const city of ['Lagos', 'Abuja', 'Port Harcourt', 'Ibadan']) await expect(page.getByRole('tabpanel').getByText(city, { exact: true })).toBeVisible()
  await expect(page.getByRole('tabpanel').getByText('0 players gained this week').first()).toBeVisible()
})

test('tournament page: prize lines, spots left, markdown rules, group link note', async ({ page }) => {
  await mockApi(page)
  await page.goto(`/compete/${E2E_TOURNAMENT_ID}`)
  await expect(page.locator('[data-prize-breakdown]')).toContainText('2nd: ₦1,500,000')
  await expect(page.getByText('Registered players get the group chat link here.')).toBeVisible()
  await page.getByRole('tab', { name: /Players/ }).click()
  await expect(page.locator('[data-spots-left]')).toContainText('11 spots left')
  await page.getByRole('tab', { name: 'Rules' }).click()
  await expect(page.getByRole('tabpanel').getByRole('heading', { name: 'Format' })).toBeVisible()
  await expect(page.getByRole('tabpanel').locator('li')).toHaveCount(2)
})

test('an unknown player gets the 404 board', async ({ page }) => {
  await mockApi(page)
  await page.goto('/players/nobody_here')
  const board = page.locator('[data-not-found]')
  await expect(board).toContainText('404')
  await expect(board.getByRole('heading', { name: 'Player not found.' })).toBeVisible()
})

test('admin: accounts tab shows the mode and the tester list', async ({ page }) => {
  await mockApi(page, { signedIn: true, admin: true, mode: 'Preview' })
  await page.context().addCookies([{ name: 'kv_session', value: '1', url: 'http://localhost:3200' }])
  await page.goto('/dashboard/admin')
  await page.getByRole('tab', { name: 'Accounts' }).click()
  await expect(page.getByText('Preview (current)')).toBeVisible()
  await expect(page.getByText('owner@example.test')).toBeVisible()
})

test('admin MFA: first visit enrols with the QR code, then shows the recovery codes once', async ({ page }) => {
  await mockApi(page, { signedIn: true, admin: true, mfa: 'not-enrolled' })
  await page.context().addCookies([{ name: 'kv_session', value: '1', url: 'http://localhost:3200' }])
  await page.goto('/dashboard/admin')
  await expect(page.getByRole('img', { name: 'QR code for your authenticator app' })).toBeVisible()
  await expect(page.getByText('JBSW Y3DP EHPK 3PXP')).toBeVisible()
  await page.getByLabel('6-digit code from the app').fill('123456')
  await page.getByRole('button', { name: 'Turn on' }).click()
  await expect(page.getByText('Save your recovery codes')).toBeVisible()
  await expect(page.getByText('E2EREC-0009')).toBeVisible()
  const next = page.getByRole('button', { name: 'Continue' })
  await expect(next).toBeDisabled()
  await page.getByLabel('I saved these codes').check()
  await next.click()
  // Shown once: after Continue the admin screen opens and the codes are gone.
  await expect(page.getByRole('tab', { name: 'Accounts' })).toBeVisible()
  await expect(page.getByText('E2EREC-0009')).toHaveCount(0)
})
