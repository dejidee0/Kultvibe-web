import type { Page } from '@playwright/test'
import { MOCK_API } from '../playwright.config'

export type MockApi = { signups: unknown[] }

/**
 * Mocks every call to the API host and blocks the real API outright, so a test can
 * never submit anything to production.
 */
export async function mockApi(page: Page, opts: { count?: number } = {}): Promise<MockApi> {
  const state: MockApi = { signups: [] }

  await page.route(/https?:\/\/([a-z0-9-]+\.)*kultvibe\.com\/api\//, route => route.abort('blockedbyclient'))

  await page.route(`${MOCK_API}/api/waitlist/count`, route =>
    route.fulfill({ json: { success: true, data: { count: opts.count ?? 120 }, message: 'Operation successful', errors: null } }))

  await page.route(`${MOCK_API}/api/waitlist`, async route => {
    if (route.request().method() === 'OPTIONS') return route.fulfill({ status: 204, headers: corsHeaders })
    const body = route.request().postDataJSON() as { email: string }
    state.signups.push(body)
    await route.fulfill({
      status: 201,
      headers: corsHeaders,
      json: {
        success: true,
        data: { id: '00000000-0000-4000-8000-000000000001', email: body.email, message: "You're on the list! Check your email for confirmation." },
        message: "You're on the list! Check your email for confirmation.",
        errors: null,
      },
    })
  })

  return state
}

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

export async function hasHorizontalScroll(page: Page) {
  return page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)
}
