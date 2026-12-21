import { describe, expect, it } from 'vitest'
import type { BracketMatch, MyMatch } from '@/lib/api/client'
import { entriesCopy } from '@/lib/figures'
import { initialRound, matchBadge } from './Bracket'
import { formatCountdown } from './Countdown'
import { pickNext } from './NextMatch'
import { blankTournament, stepProblem, toTournamentRequest } from '@/components/org/TournamentWizard'

const entry = (id: string) => ({ id, name: id, avatarUrl: null, teamId: null, seed: null, seedElo: 1000, status: 'Active', checkedIn: true, members: [] })
const match = (round: number, status: string, a = 'x', b = 'y', winner: string | null = null): BracketMatch => ({
  id: `${round}-${a}-${b}`, section: 'Winners', round, position: 1, group: null, roundLabel: `Round ${round}`, a: entry(a), b: entry(b), slotA: 'Entry', slotB: 'Entry',
  status, winnerEntryId: winner, scoreA: null, scoreB: null, uncontested: false, nextMatchId: null, readyAt: null, completedAt: null,
})

describe('bracket helpers', () => {
  it('labels every status in words', () => {
    expect(matchBadge({ status: 'Ready', uncontested: false })?.label).toBe('Live')
    expect(matchBadge({ status: 'Walkover', uncontested: false })?.label).toBe('Walkover')
    expect(matchBadge({ status: 'Confirmed', uncontested: true })?.label).toBe('Uncontested')
    expect(matchBadge({ status: 'Confirmed', uncontested: false })).toBeNull()
  })

  it("opens on the viewer's live match, else the earliest live round, else the latest decided", () => {
    const matches = [match(1, 'Confirmed', 'me', 'a', 'me'), match(2, 'Ready', 'b', 'c'), match(2, 'Ready', 'me', 'd'), match(3, 'Pending')]
    expect(initialRound(matches, 'me')).toBe(2)
    expect(initialRound([match(1, 'Confirmed', 'a', 'b', 'a'), match(2, 'Confirmed', 'a', 'c', 'a'), match(3, 'Pending')])).toBe(2)
    expect(initialRound([])).toBe(1)
  })
})

describe('countdown', () => {
  it('formats minutes, hours and overdue', () => {
    expect(formatCountdown(42 * 60_000 + 10_000)).toBe('42:10')
    expect(formatCountdown(78 * 60_000 + 40_000)).toBe('1:18:40')
    expect(formatCountdown(-(6 * 60_000 + 12_000))).toBe('−06:12')
  })
})

describe('next match', () => {
  const my = (status: string, actionNeeded: boolean): MyMatch => ({
    matchId: status, tournamentId: 't', tournamentTitle: 'Cup', game: 'FC 26', roundLabel: 'Final', status, opponent: entry('opponent'),
    readyAt: null, responseDeadline: null, noShowDeadline: null, actionNeeded,
  })
  it('prefers the match waiting on the player', () => {
    expect(pickNext([my('Pending', false), my('Submitted', false), my('Ready', true)])?.status).toBe('Ready')
    expect(pickNext([my('Pending', false), my('Submitted', false)])?.status).toBe('Submitted')
    expect(pickNext([])).toBeNull()
  })
})

describe('tournament wizard', () => {
  const now = Date.parse('2026-12-20T12:00:00Z')
  it('starts valid and sends Lagos times as UTC', () => {
    const f = { ...blankTournament(now), title: 'Founders Cup' }
    for (const step of [0, 1, 2, 3, 4]) expect(stepProblem(step, f, now)).toBeNull()
    const body = toTournamentRequest({ ...f, registrationDeadline: '2026-12-26T17:00', startsAt: '2026-12-27T18:00' })
    expect(body.registrationDeadline).toBe('2026-12-26T16:00:00.000Z')
    expect(body.startsAt).toBe('2026-12-27T17:00:00.000Z')
    expect(body.checkInWindowMinutes).toBe(30)
    expect(body.responseWindowMinutes).toBe(30)
    expect(body.noShowWindowMinutes).toBe(15)
  })

  it('mirrors the API limits', () => {
    const f = { ...blankTournament(now), title: 'Cup' }
    expect(stepProblem(0, { ...f, title: 'x' }, now)).toMatch(/title/)
    expect(stepProblem(1, { ...f, capacity: '129' }, now)).toMatch(/2 and 128/)
    expect(stepProblem(1, { ...f, format: 'RoundRobin', capacity: '33' }, now)).toMatch(/32/)
    expect(stepProblem(2, { ...f, communityLink: 'http://example.com' }, now)).toMatch(/WhatsApp/)
    expect(stepProblem(4, { ...f, registrationDeadline: '2026-12-28T10:00', startsAt: '2026-12-27T10:00' }, now)).toMatch(/before/)
    expect(stepProblem(4, { ...f, checkInWindowMinutes: '1' }, now)).toMatch(/Check-in/)
  })
})

describe('tournament entries stat block', () => {
  it('shows the count only from the threshold, and never leaks it through spots left', () => {
    expect(entriesCopy({ registeredCount: 3, capacity: 32 }, 4)).toMatchObject({ shown: false, taken: 'Be one of the first to register', spots: 'Registration open', short: '32 places' })
    expect(entriesCopy({ registeredCount: 18, capacity: 32 }, 4)).toMatchObject({ shown: true, taken: '18 of 32 places taken', spots: '14 spots left' })
    expect(entriesCopy({ registeredCount: 2, capacity: 2 }, 4)).toMatchObject({ full: true, spots: 'Full' })
  })
})
