'use client'

import Link from 'next/link'
import { Panel } from '@/components/dashboard/DashKit'
import { Chip } from '@/components/ui/Chip'
import { Skeleton } from '@/components/ui/States'
import { toast } from '@/components/ui/Toast'
import Countdown from '@/components/compete/Countdown'
import type { MyMatch, MyTournament } from '@/lib/api/client'
import { useCheckIn, useMyTournamentMatches, useMyTournaments } from '@/lib/api/queries'

// Dashboard "My next match" (C2 card pattern) and the check-in prompt. Real data only: no card when
// there is nothing to show.

const statusLine: Record<string, string> = {
  Ready: 'Ready to play',
  Submitted: 'Result reported',
  Disputed: 'With a referee',
  Pending: 'Waiting for the previous round',
}

/** The match that needs the player first: one waiting on them, else the earliest live one. */
export function pickNext(matches: MyMatch[]): MyMatch | null {
  return matches.find(m => m.actionNeeded) ?? matches.find(m => m.status !== 'Pending') ?? matches[0] ?? null
}

export function NextMatchCard() {
  const { data, isLoading } = useMyTournamentMatches()
  if (isLoading) return <Skeleton className="h-36" label="Loading your next match" />
  const m = pickNext(data ?? [])
  if (!m) return null
  const deadline = m.responseDeadline ?? m.noShowDeadline
  return (
    <Panel title="My next match" action={m.actionNeeded ? <Chip tone="brand">Your move</Chip> : <Chip>{statusLine[m.status ?? ''] ?? m.status}</Chip>} className="border-yellow">
      <div className="text-xs font-bold uppercase tracking-[0.14em] text-muted">{m.roundLabel}</div>
      <div className="ink-display mt-1 break-words text-[28px] leading-none">vs {m.opponent?.name ?? 'TBD'}</div>
      <div className="tabular mt-1 text-sm text-chalk-muted">{m.tournamentTitle} · {m.game}</div>
      {deadline && m.actionNeeded && <p className="mt-2 text-sm text-chalk-muted">{m.responseDeadline ? 'Respond within ' : 'Report ready within '}<Countdown to={deadline} className="font-bold text-chalk" /></p>}
      <Link href={`/dashboard/matches/${m.matchId}`} className="ink-focus mt-3 flex min-h-12 items-center justify-center rounded-ink bg-yellow text-sm font-bold uppercase tracking-[0.04em] text-ink">Open match room</Link>
    </Panel>
  )
}

export function CheckInButton({ row, className }: { row: MyTournament; className?: string }) {
  const checkIn = useCheckIn()
  async function go() {
    try { await checkIn.mutateAsync(row.tournament.id); toast({ title: "You're checked in", description: row.tournament.title ?? undefined }) }
    catch (e) { toast({ title: e instanceof Error ? e.message : 'Something went wrong. Please try again.', variant: 'error' }) }
  }
  return (
    <button type="button" disabled={checkIn.isPending} onClick={() => void go()} className={`ink-focus flex min-h-12 items-center justify-center rounded-ink bg-yellow px-5 text-sm font-bold uppercase tracking-[0.04em] text-ink disabled:opacity-60 ${className ?? ''}`}>
      {checkIn.isPending ? 'Checking in…' : 'Check in'}
    </button>
  )
}

/** Check-in is open for one of the player's tournaments: the most urgent thing on the dashboard. */
export function CheckInPrompt() {
  const { data } = useMyTournaments()
  const row = (data ?? []).find(r => r.canCheckIn)
  if (!row) return null
  return (
    <Panel title="Check-in open" className="border-yellow">
      <div className="font-bold">{row.tournament.title}</div>
      <p className="mt-1 text-sm text-chalk-muted">Check in before the start (<Countdown to={row.tournament.startsAt} className="font-bold text-chalk" />) or you are removed before the draw.</p>
      <CheckInButton row={row} className="mt-3 w-full" />
    </Panel>
  )
}
