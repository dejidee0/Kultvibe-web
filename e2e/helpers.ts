import type { BrowserContext, Page } from '@playwright/test'
import { MOCK_API } from '../playwright.config'

export type MockApi = {
  signups: unknown[]
  registered: unknown[]
  profileUpdates: unknown[]
  signedIn: boolean
}

const corsHeaders = {
  'Access-Control-Allow-Origin': 'http://localhost:3200',
  'Access-Control-Allow-Credentials': 'true',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-KV-Client',
  'Access-Control-Allow-Methods': 'GET, POST, PATCH, OPTIONS',
}

const envelope = (data: unknown, message = 'Operation successful') => ({ success: true, data, message, errors: null })

/**
 * Mocks every call to the API host and blocks the real API outright, so a test can
 * never submit anything to production. Auth endpoints keep a tiny in-memory account.
 */
export async function mockApi(page: Page, opts: { count?: number; signedIn?: boolean } = {}): Promise<MockApi> {
  const state: MockApi = { signups: [], registered: [], profileUpdates: [], signedIn: !!opts.signedIn }
  const user = { id: '00000000-0000-4000-8000-000000000002', email: 'e2e@example.test', handle: null as string | null, userType: 'Gamer', roles: [], interests: [], games: [] as string[], city: null as string | null, emailVerified: true, onboarded: false, createdAt: new Date().toISOString() }
  const session = () => ({ accessToken: 'e2e-access-token', accessTokenExpiresAt: new Date(Date.now() + 15 * 60_000).toISOString(), user })

  await page.route(/https?:\/\/([a-z0-9-]+\.)*kultvibe\.com\/api\//, route => route.abort('blockedbyclient'))

  await page.route(`${MOCK_API}/**`, async route => {
    const request = route.request()
    const url = new URL(request.url())
    const method = request.method()
    if (method === 'OPTIONS') return route.fulfill({ status: 204, headers: corsHeaders })
    const reply = (status: number, body: unknown) => route.fulfill({ status, headers: corsHeaders, json: body })

    switch (`${method} ${url.pathname}`) {
      case 'GET /api/waitlist/count':
        return reply(200, envelope({ count: opts.count ?? 120 }))
      case 'POST /api/waitlist': {
        const body = request.postDataJSON() as { email: string }
        state.signups.push(body)
        return reply(201, envelope({ id: '00000000-0000-4000-8000-000000000001', email: body.email, message: "You're on the list! Check your email for confirmation." }, "You're on the list! Check your email for confirmation."))
      }
      case 'POST /api/auth/refresh':
        return state.signedIn ? reply(200, envelope(session())) : reply(401, { success: false, data: null, message: 'Your session has ended. Please sign in again.', errors: null })
      case 'POST /api/auth/register': {
        const body = request.postDataJSON() as { email: string }
        state.registered.push(body)
        user.email = body.email
        return reply(202, envelope({ message: 'Check your email for a 6-digit code.' }))
      }
      case 'POST /api/auth/verify-otp': {
        const body = request.postDataJSON() as { code: string }
        if (body.code !== '123456') return reply(400, { success: false, data: null, message: 'Validation failed', errors: ['That code is invalid or has expired. Request a new one.'] })
        state.signedIn = true
        return reply(200, envelope(session()))
      }
      case 'GET /api/auth/me':
        return reply(200, envelope(user))
      case 'PATCH /api/users/me': {
        const body = request.postDataJSON() as Record<string, unknown>
        state.profileUpdates.push(body)
        Object.assign(user, body.handle ? { handle: body.handle } : {}, body.userType ? { userType: body.userType } : {}, body.games ? { games: body.games } : {}, body.city !== undefined ? { city: body.city } : {})
        if (body.completeOnboarding) user.onboarded = true
        return reply(200, envelope(user))
      }
      case 'GET /api/auth/oauth/providers':
        return reply(200, envelope([]))
      case 'POST /api/auth/logout':
        state.signedIn = false
        return reply(200, envelope(null, 'Signed out'))
      default:
        return reply(404, { success: false, data: null, message: 'Not mocked', errors: null })
    }
  })

  return state
}

/** The non-secret marker the middleware checks before rendering /dashboard. */
export async function setSessionMarker(context: BrowserContext) {
  await context.addCookies([{ name: 'kv_session', value: '1', url: 'http://localhost:3200' }])
}

export async function hasHorizontalScroll(page: Page) {
  return page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)
}
