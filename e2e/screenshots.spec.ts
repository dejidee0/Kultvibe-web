import { readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { test, type Page } from '@playwright/test'
import { E2E_TOURNAMENT_ID, mockApi, setSessionMarker } from './helpers'

// Run with E2E_SCREENSHOTS=.artifacts/prompt2 to capture every route at 390 and 1440,
// plus side-by-side comparisons with the approved boards.

const out = process.env.E2E_SCREENSHOTS
// The comparison test reads the app screenshots taken first.
test.describe.configure({ mode: 'serial' })
const routes: [string, string][] = [
  ['home', '/'], ['discover', '/discover'], ['compete', '/compete'], ['tourney', `/compete/${E2E_TOURNAMENT_ID}`],
  ['streams', '/streams'], ['watch', '/streams/ghostalpha'], ['leaderboards', '/leaderboards'], ['profile', '/players/e2e_player'],
  ['creators', '/creators'], ['community', '/community'], ['login', '/login'], ['register', '/register'],
  ['verify', '/verify?email=you%40email.com'], ['forgot-password', '/forgot-password'], ['reset-password', '/reset-password?email=you%40email.com'],
  ['onboarding', '/onboarding'], ['dashboard', '/dashboard'], ['tournaments', '/dashboard/tournaments'], ['match-room', '/dashboard/matches/cs2-r16'],
  ['rank', '/dashboard/rank'], ['wallet', '/dashboard/wallet'], ['notifications', '/dashboard/notifications'], ['settings', '/dashboard/settings'],
  ['go-live', '/dashboard/stream'], ['creator-hub', '/dashboard/creator'], ['teams', '/dashboard/teams'], ['referrals', '/dashboard/referrals'], ['admin', '/dashboard/admin'], ['404', '/not-a-page'],
]
const boards: Record<string, [string, string]> = {
  home: ['HomeMobile', 'HomeDesktop'], compete: ['CompeteMobile', 'CompeteDesktop'], streams: ['StreamsMobile', 'StreamsDesktop'],
  watch: ['WatchMobile', 'WatchDesktop'], dashboard: ['DashMobile', 'DashDesktop'], wallet: ['C10Wallet', 'C10Wallet'],
}

async function settle(page: Page) {
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 500) { window.scrollTo(0, y); await new Promise(r => setTimeout(r, 60)) }
    window.scrollTo(0, 0)
  })
  await page.waitForTimeout(400)
}

for (const width of [390, 1440]) {
  test(`screenshots at ${width}px`, async ({ page, context }) => {
    test.skip(!out, 'set E2E_SCREENSHOTS to capture')
    test.setTimeout(1_200_000)
    await mockApi(page, { signedIn: true })
    await setSessionMarker(context)
    await page.setViewportSize({ width, height: width < 768 ? 844 : 900 })
    for (const [name, route] of routes) {
      await page.goto(route)
      await settle(page)
      try {
        await page.screenshot({ path: `${out}/${name}-${width}.png`, fullPage: true })
      } catch {
        // Very tall pages can exceed the browser's capture limit: keep the first screen.
        await page.screenshot({ path: `${out}/${name}-${width}.png` })
      }
    }
  })
}

test('side-by-side with the boards', async ({ browser }) => {
  test.skip(!out, 'set E2E_SCREENSHOTS to capture')
  test.setTimeout(1_200_000)
  const screens = resolve('docs/design/screens')
  for (const [name, [mobileBoard, desktopBoard]] of Object.entries(boards)) {
    for (const [width, board] of [[390, mobileBoard], [1440, desktopBoard]] as const) {
      const page = await browser.newPage({ viewport: { width: width === 390 ? 390 : 1440, height: 900 } })
      await page.goto(pathToFileURL(join(screens, `${board}.html`)).href)
      await page.waitForTimeout(800)
      const boardShot = await page.screenshot({ fullPage: false })
      await page.close()
      const app = readFileSync(`${out}/${name}-${width}.png`)
      const compare = await browser.newPage({ viewport: { width: width * 2 + 48, height: 1000 } })
      await compare.setContent(`<body style="margin:0;background:#0C0C0D;color:#F5F5F2;font:700 14px Inter,Arial">
        <div style="display:flex;gap:16px;padding:16px;align-items:flex-start">
          <figure style="margin:0;width:${width}px"><figcaption style="padding:0 0 8px">BOARD · ${board}</figcaption><img style="width:100%" src="data:image/png;base64,${boardShot.toString('base64')}"></figure>
          <figure style="margin:0;width:${width}px"><figcaption style="padding:0 0 8px">APP · ${name} (first screen)</figcaption><img style="width:100%;object-fit:cover;object-position:top;height:900px" src="data:image/png;base64,${app.toString('base64')}"></figure>
        </div></body>`)
      await compare.screenshot({ path: `${out}/compare-${name}-${width}.png`, fullPage: true })
      await compare.close()
    }
  }
})
