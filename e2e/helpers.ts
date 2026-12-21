import type { BrowserContext, Page } from '@playwright/test'
import { MOCK_API } from '../playwright.config'

export type MockApi = {
  signups: unknown[]
  registered: unknown[]
  /** Set once the mocked MFA enrolment is confirmed. */
  mfaEnrolled?: boolean
  profileUpdates: unknown[]
  signedIn: boolean
}

const corsHeaders = {
  'Access-Control-Allow-Origin': 'http://localhost:3200',
  'Access-Control-Allow-Credentials': 'true',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-KV-Client',
  'Access-Control-Allow-Methods': 'GET, POST, PATCH, PUT, DELETE, OPTIONS',
}

const envelope = (data: unknown, message = 'Operation successful') => ({ success: true, data, message, errors: null })
const paged = (items: unknown[]) => ({ items, total: items.length, page: 1, pageSize: 25, totalPages: 1 })

/** Test fixtures for the Phase 2 endpoints. Mock data lives only in these tests, never in production. */
export const E2E_TOURNAMENT_ID = '11111111-1111-4111-8111-111111111111'
const ref = (handle: string, foundingNumber: number | null = null) => ({ handle, avatarUrl: null, isFoundingMember: foundingNumber !== null, foundingNumber })
const tournament = {
  id: E2E_TOURNAMENT_ID, title: 'E2E Lagos Open', game: 'FC 26', format: 'SingleElimination', status: 'Open', capacity: 16, registeredCount: 5,
  registrationDeadline: '2030-01-01T17:00:00Z', startsAt: '2030-01-02T17:00:00Z', minElo: null, prizeDescription: 'Trophy', sponsorName: null, city: 'Lagos', registrationOpen: true,
  platform: 'Console', checkInAt: '2030-01-02T16:30:00Z', prizeBreakdown: ['1st: ₦3,500,000', '2nd: ₦1,500,000'], sponsorLogoUrl: null, isFeatured: true, spotsLeft: 11,
}
const rank = { tier: 'Gravel', label: 'Gravel', elo: 1000, nextTier: 'CopperShield', nextTierMinElo: 1100 }
const streak = { current: 0, longest: 0, playedToday: false }
const tiers = [['Gravel', 'Gravel', 0], ['CopperShield', 'Copper Shield', 1100], ['IronFang', 'Iron Fang', 1250], ['Savanna', 'Savanna', 1400], ['Lion', 'Lion', 1550], ['Obsidian', 'Obsidian', 1750], ['DiamondFang', 'Diamond Fang', 1950], ['ArenaKing', 'Arena King', 2100]].map(([tier, label, minElo]) => ({ tier, label, minElo }))
const cities = ['Lagos', 'Abuja', 'Port Harcourt', 'Ibadan', 'Other'].map((city, i) => ({ position: i + 1, city, eloGained: i === 0 ? 32 : 0, players: i === 0 ? 1 : 0 }))
const leaderRow = (position: number, handle: string, founding: number | null) => ({ position, player: ref(handle, founding), city: 'Lagos', game: 'FC 26', elo: 1032 - position, tier: 'Gravel', periodGain: 16, wins: 2, losses: 1 })
const profile = {
  handle: 'e2e_player', userType: 'Gamer', avatarUrl: null, bio: 'Plays FC on weekends.', region: 'South West', city: 'Lagos', mainGame: 'FC 26', games: ['FC 26'],
  isFoundingMember: true, foundingNumber: 1, joinedAt: '2026-12-01T10:00:00Z', overall: { ...rank, elo: 1016 },
  ratings: [{ game: 'FC 26', elo: 1016, tier: 'Gravel', tierLabel: 'Gravel', wins: 1, losses: 0, nextTier: 'CopperShield', nextTierMinElo: 1100 }],
  streak: { current: 1, longest: 1, playedToday: true }, achievements: [], teams: [], placements: [],
  recentMatches: [{ id: '22222222-2222-4222-8222-222222222222', tournamentId: E2E_TOURNAMENT_ID, game: 'FC 26', playerA: ref('e2e_player', 1), playerB: ref('rival_one'), winnerHandle: 'e2e_player', scoreA: 3, scoreB: 1, deltaA: 16, deltaB: -16, evidenceUrl: null, isReversal: false, reversesMatchId: null, reversed: false, note: null, playedAt: '2026-12-02T18:00:00Z' }],
}

/**
 * Mocks every call to the API host and blocks the real API outright, so a test can
 * never submit anything to production. Auth endpoints keep a tiny in-memory account.
 */
export type MockOptions = { mfa?: 'verified' | 'not-enrolled'; count?: number; signedIn?: boolean; admin?: boolean; founding?: boolean; mode?: 'Closed' | 'Preview' | 'Open'; featured?: boolean; emptyBoards?: boolean }
export async function mockApi(page: Page, opts: MockOptions = {}): Promise<MockApi> {
  const state: MockApi = { signups: [], registered: [], profileUpdates: [], signedIn: !!opts.signedIn }
  const user = { id: '00000000-0000-4000-8000-000000000002', email: 'e2e@example.test', handle: null as string | null, userType: 'Gamer', roles: opts.admin ? ['Admin'] : [] as string[], interests: [], games: [] as string[], city: null as string | null, emailVerified: true, onboarded: false, createdAt: new Date().toISOString(),
    bio: null, avatarUrl: null, region: null, mainGame: null, phoneMasked: null, phoneVerified: false, isFoundingMember: !!opts.founding, foundingNumber: opts.founding ? 42 : null, referralCode: 'E2ECODE1' }
  const session = () => ({ accessToken: 'e2e-access-token', accessTokenExpiresAt: new Date(Date.now() + 15 * 60_000).toISOString(), user })

  await page.route(/https?:\/\/([a-z0-9-]+\.)*kultvibe\.com\/api\//, route => route.abort('blockedbyclient'))

  await page.route(`${MOCK_API}/**`, async route => {
    const request = route.request()
    const url = new URL(request.url())
    const method = request.method()
    if (method === 'OPTIONS') return route.fulfill({ status: 204, headers: corsHeaders })
    const reply = (status: number, body: unknown) => route.fulfill({ status, headers: corsHeaders, json: body })

    const path = url.pathname
    const detail = () => ({ ...tournament, rules: '## Format\n- Best of three\n- **No** substitutes', schedule: 'Kick-off 6pm.', isRegistered: state.signedIn ? false : null, players: [ref('e2e_player', 1)], matches: [], communityLink: null, hasCommunityLink: true, placements: [] })
    if (method === 'GET' && path === '/api/tournaments/featured') return reply(200, envelope(opts.featured ? tournament : null))
    if (method === 'GET' && path === `/api/admin/tournaments/${E2E_TOURNAMENT_ID}`) return reply(200, envelope({ ...detail(), communityLink: 'https://chat.whatsapp.com/e2e' }))
    if (method === 'GET' && path.startsWith('/api/tournaments/')) {
      return path.endsWith(E2E_TOURNAMENT_ID) ? reply(200, envelope(detail())) : reply(404, { success: false, data: null, message: 'Tournament not found', errors: null })
    }
    if (method === 'GET' && path.startsWith('/api/players/')) {
      return decodeURIComponent(path.split('/').pop() ?? '').toLowerCase() === 'e2e_player' ? reply(200, envelope(profile)) : reply(404, { success: false, data: null, message: 'Player not found', errors: null })
    }
    if (path.startsWith('/hubs/')) return reply(404, { success: false, data: null, message: 'No realtime in tests', errors: null })

    switch (`${method} ${path}`) {
      case 'GET /api/public/config':
        return reply(200, envelope({ accountsMode: opts.mode ?? 'Open', phoneVerification: false, oAuthGoogle: false, oAuthDiscord: false }))
      case 'GET /api/tournaments':
        return reply(200, envelope(paged(opts.emptyBoards ? [] : [tournament])))
      case 'GET /api/leaderboards':
        return reply(200, envelope(paged(opts.emptyBoards ? [] : [leaderRow(1, 'e2e_player', 1), leaderRow(2, 'rival_one', null), leaderRow(3, 'rival_two', 3), leaderRow(4, 'a_very_long_handle_20', null)])))
      case 'GET /api/leaderboards/cities':
        return reply(200, envelope({ weekStartsAt: '2026-11-30T23:00:00Z', cities: opts.emptyBoards ? [] : cities }))
      case 'GET /api/admin/settings/accounts':
        return reply(200, envelope({ mode: opts.mode ?? 'Open', modeSource: 'config', previewAllowList: ['owner@example.test'] }))
      case 'GET /api/leaderboards/recruiters':
        return reply(200, envelope(paged([])))
      case 'GET /api/leaderboards/tiers':
        return reply(200, envelope(tiers))
      case 'GET /api/search':
        return reply(200, envelope({ players: [], creators: [], tournaments: [tournament], page: 1, pageSize: 5 }))
      case 'GET /api/users/me/ranks':
        return reply(200, envelope({ overall: rank, ratings: [], history: [], streak, tiers }))
      case 'GET /api/users/me/streak':
        return reply(200, envelope(streak))
      case 'GET /api/users/me/matches':
      case 'GET /api/users/me/tournaments':
      case 'GET /api/users/me/achievements':
      case 'GET /api/users/me/teams':
      case 'GET /api/users/me/team-invites':
        return reply(200, envelope([]))
      case 'GET /api/users/me/referrals':
        return reply(200, envelope({ code: 'E2ECODE1', signups: 0, converted: 0, rewardStatus: 'Pending', recent: [] }))
      case 'GET /api/notifications':
        return reply(200, envelope(paged([])))
      case 'GET /api/notifications/unread-count':
        return reply(200, envelope({ unread: 0 }))
      case 'GET /api/admin/matches':
      case 'GET /api/admin/users':
        return reply(200, envelope(paged([])))
      case 'GET /api/admin/signups/sources':
        return reply(200, envelope([]))
      case 'GET /api/admin/settings/founding-members':
        return reply(200, envelope({ limit: 1000, assigned: 0, fromWaitlist: 0, lastNumber: null }))
      case 'GET /api/waitlist/count':
        return reply(200, envelope({ count: opts.count ?? 120 }))
      case 'POST /api/waitlist': {
        const body = request.postDataJSON() as { email: string }
        state.signups.push(body)
        return reply(201, envelope({ id: '00000000-0000-4000-8000-000000000001', email: body.email, referralCode: 'WAIT1234', message: "You're on the list! Check your email for confirmation." }, "You're on the list! Check your email for confirmation."))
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
      // Prompt 5 (A4): admin screens sit behind the MFA gate. Default: enrolled and verified in the last 12 hours.
      case 'GET /api/auth/mfa':
        return reply(200, envelope(opts.mfa === 'not-enrolled' && !state.mfaEnrolled
          ? { required: true, enabled: false, recoveryCodesLeft: 0, verifiedUntil: null }
          : { required: !!opts.admin, enabled: !!opts.admin, recoveryCodesLeft: 10, verifiedUntil: new Date(Date.now() + 12 * 3_600_000).toISOString() }))
      case 'POST /api/auth/mfa/enroll':
        return reply(200, envelope({ secret: 'JBSW Y3DP EHPK 3PXP', otpauthUri: 'otpauth://totp/KultVibe:e2e?secret=JBSWY3DPEHPK3PXP', qrSvg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><rect width="10" height="10"/></svg>' }))
      case 'POST /api/auth/mfa/enroll/confirm': {
        const body = request.postDataJSON() as { code: string }
        if (body.code !== '123456') return reply(400, { success: false, data: null, message: 'That code did not work.', errors: ['That code did not work.'] })
        state.mfaEnrolled = true
        return reply(200, envelope({ session: session(), recoveryCodes: Array.from({ length: 10 }, (_, i) => `E2EREC-${String(i).padStart(4, '0')}`) }))
      }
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

/** For failure messages: the elements that stick out past the viewport. */
export async function wideElements(page: Page) {
  return page.evaluate(() => {
    const d = document.documentElement, w = d.clientWidth
    // Skip elements inside a scroller or clipper: they cannot widen the page.
    const clipped = (e: Element) => { for (let a = e.parentElement; a && a !== document.body && a !== d; a = a.parentElement) if (getComputedStyle(a).overflowX !== 'visible') return true; return false }
    return `scrollWidth ${d.scrollWidth} > clientWidth ${w}; ` + [...document.querySelectorAll('body *')].filter(e => e.getBoundingClientRect().right > w && getComputedStyle(e).position !== 'fixed' && !clipped(e))
      .slice(0, 4).map(e => `${e.tagName.toLowerCase()}.${String(e.getAttribute('class') ?? '').slice(0, 80)} (right ${Math.round(e.getBoundingClientRect().right)}px)`).join(' | ')
  })
}

export async function hasHorizontalScroll(page: Page) {
  return page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)
}
