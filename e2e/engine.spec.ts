import { expect, test, type Page } from '@playwright/test'
import { MOCK_API } from '../playwright.config'
import { hasHorizontalScroll, mockApi, setSessionMarker, wideElements } from './helpers'

// Prompt 6: tournament engine screens against a mocked, stateful API (never the real one).
// Organiser wizard → draft → publish; referee ruling; public live bracket with badges at 320px.

const ORG = 'e2e-esports'
const TOURNAMENT = '22222222-2222-4222-8222-222222222222'
const LIVE = '33333333-3333-4333-8333-333333333333'
const DISPUTE = '44444444-4444-4444-8444-444444444444'
const cors = { 'Access-Control-Allow-Origin': 'http://localhost:3200', 'Access-Control-Allow-Credentials': 'true' }
const ok = (data: unknown, message = 'Operation successful') => ({ success: true, data, message, errors: null })
const ref = (handle: string) => ({ handle, avatarUrl: null, isFoundingMember: false, foundingNumber: null })
const entry = (id: string, name: string, seed: number) => ({ id, name, avatarUrl: null, teamId: null, seed, seedElo: 1100 - seed * 10, status: 'Active', checkedIn: true, members: [] })
const org = { id: '55555555-5555-4555-8555-555555555555', name: 'E2E Esports', slug: ORG, bio: null, contactEmail: 'org@example.test', city: 'Lagos', website: null, xHandle: null, instagram: null, discord: null,
  logoUrl: null, status: 'Approved', isPlatform: false, verificationRequested: false, reviewNote: null, myRole: 'Owner', canManage: true, owner: ref('e2e_player'), createdAt: '2026-12-01T10:00:00Z' }

const detail = (id: string, over: Record<string, unknown> = {}) => ({
  id, title: 'E2E Weekend Clash', game: 'FC 26', format: 'SingleElimination', status: 'Open', capacity: 8, registeredCount: 0, registrationDeadline: '2030-01-01T16:00:00Z',
  startsAt: '2030-01-01T17:00:00Z', minElo: null, prizeDescription: 'Trophy and ₦500,000', sponsorName: null, rules: null, schedule: null, city: null, registrationOpen: true, isRegistered: null,
  players: [], matches: [], platform: null, checkInAt: '2030-01-01T16:30:00Z', prizeBreakdown: [], communityLink: null, hasCommunityLink: false, sponsorLogoUrl: null, isFeatured: false,
  spotsLeft: 8, placements: [], stage: 'Draft', organisationName: org.name, organisationSlug: ORG, entryType: 'Solo', teamSize: 1, checkInWindowMinutes: 30, responseWindowMinutes: 30,
  noShowWindowMinutes: 15, bracketReset: true, groupSize: 4, groupAdvance: 2, checkInOpensAt: '2030-01-01T16:30:00Z', championName: null, prizePaid: false, myEntry: null, canCheckIn: false, checkedInCount: 0,
  ...over,
})

const [a, b, c, d] = [entry('a1111111-1111-4111-8111-111111111111', 'shadow_ng', 1), entry('b1111111-1111-4111-8111-111111111111', 'abuja_ace', 2),
  entry('c1111111-1111-4111-8111-111111111111', 'ph_kings', 3), entry('d1111111-1111-4111-8111-111111111111', 'yaba_titan', 4)]
const bm = (id: string, round: number, position: number, A: typeof a | null, B: typeof a | null, status: string, over: Record<string, unknown> = {}) => ({
  id, section: 'Winners', round, position, group: null, roundLabel: round === 2 ? 'Final' : 'Semi-final', a: A, b: B, slotA: A ? 'Entry' : 'Pending', slotB: B ? 'Entry' : 'Pending',
  status, winnerEntryId: null, scoreA: null, scoreB: null, uncontested: false, nextMatchId: null, readyAt: null, completedAt: null, ...over,
})
const liveBracket = {
  tournamentId: LIVE, format: 'SingleElimination', stage: 'Live', entryType: 'Solo', drawn: true, standings: [], champion: null, myEntryId: null,
  matches: [
    bm('m1', 1, 1, a, d, 'Confirmed', { winnerEntryId: a.id, scoreA: 3, scoreB: 1 }),
    bm('m2', 1, 2, b, c, 'Walkover', { winnerEntryId: b.id }),
    bm('m3', 2, 1, a, b, 'Ready'),
  ],
}

async function mockEngine(page: Page) {
  const state = { created: null as Record<string, unknown> | null, stage: 'Draft', ruling: null as Record<string, unknown> | null }
  const manage = () => ({
    tournament: detail(TOURNAMENT, { ...(state.created ?? {}), stage: state.stage, status: state.stage === 'Published' ? 'Open' : state.stage }),
    stage: state.stage, actions: state.stage === 'Draft' ? ['Publish', 'Cancel'] : ['CloseRegistration', 'OpenCheckIn', 'Cancel'],
    entries: [], noShows: [], disputes: [], checkedIn: 0, checkInOpensAt: '2030-01-01T16:30:00Z', prizePaidAt: null, cancelReason: null, formatEnabled: true,
    bracket: { tournamentId: TOURNAMENT, format: 'SingleElimination', stage: state.stage, entryType: 'Solo', drawn: false, matches: [], standings: [], champion: null, myEntryId: null },
  })
  const row = () => ({
    id: DISPUTE, matchId: 'm3', tournamentId: LIVE, tournamentTitle: 'E2E Live Cup', game: 'FC 26', organisationName: org.name, organisationSlug: ORG, matchLabel: 'shadow_ng vs abuja_ace',
    roundLabel: 'Final', reason: 'Scores did not match', automatic: true, status: state.ruling ? 'Ruled' : 'Claimed', openedAt: new Date(Date.now() - 20 * 60_000).toISOString(),
    slaDeadline: new Date(Date.now() + 100 * 60_000).toISOString(), overdue: false, escalated: false, missedSla: false, referee: ref('e2e_player'),
    ruling: state.ruling ? 'Result' : null, ruledAt: state.ruling ? new Date().toISOString() : null, minutesToRule: state.ruling ? 20 : null, flagCount: 1,
  })
  const dispute = () => ({
    dispute: row(), a, b, flags: [{ kind: 'SameDevice', detail: 'Both reports came from one device', createdAt: '2030-01-01T18:10:00Z' }],
    submissions: [
      { id: 's1', entryId: a.id, submittedBy: 'shadow_ng', scoreA: 2, scoreB: 1, clipUrl: null, evidenceCount: 0, createdAt: '2030-01-01T18:05:00Z', mine: false },
      { id: 's2', entryId: b.id, submittedBy: 'abuja_ace', scoreA: 1, scoreB: 2, clipUrl: null, evidenceCount: 0, createdAt: '2030-01-01T18:06:00Z', mine: false },
    ],
    evidence: [], winnerEntryId: state.ruling ? a.id : null, scoreA: state.ruling ? 2 : null, scoreB: state.ruling ? 1 : null,
    ruleApplied: (state.ruling?.ruleApplied as string) ?? null, rulingReason: (state.ruling?.reason as string) ?? null, canRule: !state.ruling,
  })

  await page.route(`${MOCK_API}/api/**`, async route => {
    const request = route.request()
    const path = new URL(request.url()).pathname
    const key = `${request.method()} ${path}`
    const reply = (data: unknown, status = 200) => route.fulfill({ status, headers: cors, json: ok(data) })
    if (request.method() === 'OPTIONS') return route.fallback()
    if (key === 'GET /api/public/config') return reply({ accountsMode: 'Open', phoneVerification: false, oAuthGoogle: false, oAuthDiscord: false, turnstile: false, enabledFormats: ['SingleElimination', 'DoubleElimination'], statThresholds: { WaitlistCount: 25, TournamentEntries: 4 } })
    if (key === 'GET /api/orgs/mine') return reply([org])
    if (key === `GET /api/orgs/${ORG}`) return reply({ organisation: org, runningNow: 0, liveMatches: 0, playersThisMonth: 0, needsAction: 0, openDisputes: 0, noShows: 0, tournaments: [], attention: [] })
    if (key === `POST /api/orgs/${ORG}/tournaments`) { state.created = request.postDataJSON(); return reply(manage(), 201) }
    if (key === `GET /api/orgs/${ORG}/tournaments/${TOURNAMENT}`) return reply(manage())
    if (key === `POST /api/orgs/${ORG}/tournaments/${TOURNAMENT}/publish`) { state.stage = 'Published'; return reply(manage()) }
    if (key === `GET /api/referee/disputes/${DISPUTE}`) return reply(dispute())
    if (key === `POST /api/referee/disputes/${DISPUTE}/ruling`) { state.ruling = request.postDataJSON(); return reply(dispute()) }
    if (key === 'GET /api/referee/queue') return reply({ items: [row()], open: 1, overdue: 0, ruledToday: 0, averageMinutesToday: null })
    if (key === `GET /api/tournaments/${LIVE}`) return reply(detail(LIVE, { title: 'E2E Live Cup', status: 'InProgress', stage: 'Live', registrationOpen: false, registeredCount: 4, capacity: 4, spotsLeft: 0 }))
    if (key === `GET /api/tournaments/${LIVE}/bracket`) return reply(liveBracket)
    return route.fallback()
  })
  return state
}

test('organiser: wizard saves a draft with Lagos times as UTC, then publishes from the console', async ({ page, context }) => {
  await setSessionMarker(context)
  await mockApi(page, { signedIn: true })
  const state = await mockEngine(page)
  await page.setViewportSize({ width: 390, height: 900 })
  await page.goto(`/org/${ORG}/tournaments/new`)

  await page.getByLabel('Title').fill('E2E Weekend Clash')
  await page.getByRole('button', { name: /continue to format/i }).click()
  await page.getByLabel('Double Elimination').check()
  await page.getByRole('button', { name: /continue to rules/i }).click()
  await page.getByLabel('Rules').fill('Best of three. Screenshots required.')
  await page.getByRole('button', { name: /continue to prize/i }).click()
  await page.getByLabel('Prize (optional)').fill('Trophy and ₦500,000')
  await page.getByRole('button', { name: /continue to schedule/i }).click()
  await page.getByLabel('Registration closes (Lagos time)').fill('2030-01-01T17:00')
  await page.getByLabel('Starts (Lagos time)').fill('2030-01-01T18:00')
  await page.getByRole('button', { name: /continue to review/i }).click()
  await expect(page.getByText('Double Elimination with grand final reset')).toBeVisible()
  expect(await hasHorizontalScroll(page), await wideElements(page)).toBe(false)
  await page.getByRole('button', { name: 'Save draft' }).click()

  await expect(page).toHaveURL(new RegExp(`/org/${ORG}/tournaments/${TOURNAMENT}$`))
  expect(state.created).toMatchObject({ title: 'E2E Weekend Clash', format: 'DoubleElimination', entryType: 'Solo', capacity: 16, bracketReset: true,
    registrationDeadline: '2030-01-01T16:00:00.000Z', startsAt: '2030-01-01T17:00:00.000Z', checkInWindowMinutes: 30, responseWindowMinutes: 30, noShowWindowMinutes: 15, isFeatured: false })
  await page.getByRole('button', { name: 'Publish' }).click()
  await expect(page.getByText('Registration open').first()).toBeVisible()
  await expect(page.getByRole('button', { name: 'Start check-in' })).toBeVisible()
})

test('referee: both sides and the flag side by side, then a ruling with a reason', async ({ page, context }) => {
  await setSessionMarker(context)
  await mockApi(page, { signedIn: true, admin: true })
  const state = await mockEngine(page)
  await page.setViewportSize({ width: 360, height: 900 })
  await page.goto(`/referee/disputes/${DISPUTE}`)

  await expect(page.getByRole('heading', { name: 'shadow_ng vs abuja_ace' })).toBeVisible()
  await expect(page.getByText('Both reports came from one device')).toBeVisible()
  await page.getByLabel('shadow_ng', { exact: true }).check()
  await page.getByLabel('Reason (both sides see it)').fill('Scoreboard screenshot shows 2-1. Original result stands.')
  await page.getByRole('button', { name: 'Submit ruling' }).click()
  await expect(page.getByRole('heading', { name: 'Ruling', exact: true })).toBeVisible()
  expect(state.ruling).toMatchObject({ ruling: 'Result', winnerEntryId: a.id, reason: 'Scoreboard screenshot shows 2-1. Original result stands.' })
  expect(await hasHorizontalScroll(page), await wideElements(page)).toBe(false)
})

test('public live bracket: status, score and walkover badges, no horizontal scroll from 320px', async ({ page }) => {
  await mockApi(page)
  await mockEngine(page)
  for (const width of [320, 390, 1440]) {
    await page.setViewportSize({ width, height: 900 })
    await page.goto(`/compete/${LIVE}`)
    await expect(page.getByRole('tab', { name: 'Bracket' })).toHaveAttribute('aria-selected', 'true')
    // Phones open on the live round (the final) with round chips for the rest; desktop shows every round.
    if (width < 1024) {
      await expect(page.getByRole('group', { name: 'Round' }).getByRole('button', { name: 'Final', exact: true })).toHaveAttribute('aria-pressed', 'true')
      await expect(page.getByRole('group', { name: 'Round' }).getByRole('button', { name: 'Semi-final', exact: true })).toBeVisible()
      await expect(page.getByText('Live', { exact: true }).filter({ visible: true }).first()).toBeVisible()
    } else {
      await expect(page.getByText('Walkover', { exact: true }).filter({ visible: true }).first()).toBeVisible()
      await expect(page.getByText('Live', { exact: true }).filter({ visible: true }).first()).toBeVisible()
    }
    expect(await hasHorizontalScroll(page), `${width}px: ${await wideElements(page)}`).toBe(false)
  }
})
