'use client'

import Link from 'next/link'
import { useMemo, useState } from 'react'
import { Chip, FilterChips, type ChipTone } from '@/components/ui/Chip'
import type { Bracket, BracketMatch, EntryRef, Standing } from '@/lib/api/client'
import { cn } from '@/lib/cn'

// Live bracket (A4 Bracket tab, G5 console). Mobile first: one round at a time from 320px with a round
// picker; from 1024px every round of a section sits side by side. The viewer's path is outlined in yellow.

const sectionLabel: Record<string, string> = {
  Winners: 'Winners bracket', Losers: 'Losers bracket', GrandFinal: 'Grand final',
  RoundRobin: 'Matches', Group: 'Group matches', Playoff: 'Playoffs',
}
const sectionOrder = ['Winners', 'Losers', 'GrandFinal', 'Group', 'Playoff', 'RoundRobin']
const active = new Set<string | null>(['Ready', 'Submitted', 'Disputed'])

/** Status badge for a match: a word on every badge, never colour alone. Null when the score says it all. */
export function matchBadge(m: Pick<BracketMatch, 'status' | 'uncontested'>): { label: string; tone: ChipTone } | null {
  switch (m.status) {
    case 'Ready': return { label: 'Live', tone: 'live' }
    case 'Submitted': return { label: 'Awaiting confirmation', tone: 'neutral' }
    case 'Disputed': return { label: 'Disputed', tone: 'error' }
    case 'Ruled': return { label: 'Referee ruled', tone: 'neutral' }
    case 'Walkover': return { label: 'Walkover', tone: 'neutral' }
    case 'DoubleDisqualified': return { label: 'Double DQ', tone: 'error' }
    case 'Confirmed': return m.uncontested ? { label: 'Uncontested', tone: 'neutral' } : null
    default: return null
  }
}

const involves = (m: BracketMatch, entryId: string | null | undefined) => !!entryId && (m.a?.id === entryId || m.b?.id === entryId)

/** The round to open first: the viewer's live match, else the earliest live round, else the latest decided one. */
export function initialRound(matches: BracketMatch[], myEntryId?: string | null): number {
  if (!matches.length) return 1
  const mine = matches.filter(m => active.has(m.status) && involves(m, myEntryId))
  if (mine.length) return Math.min(...mine.map(m => m.round))
  const live = matches.filter(m => active.has(m.status))
  if (live.length) return Math.min(...live.map(m => m.round))
  const decided = matches.filter(m => m.winnerEntryId)
  return decided.length ? Math.max(...decided.map(m => m.round)) : Math.min(...matches.map(m => m.round))
}

function Side({ entry, slot, score, won, mine }: { entry: EntryRef | null; slot: string | null; score: number | null; won: boolean; mine: boolean }) {
  const name = entry?.name ?? (slot === 'Empty' ? 'Bye' : 'TBD')
  return (
    <div className={cn('tabular flex min-h-11 items-center gap-2 px-3', won && 'bg-white/[0.04]')}>
      <span className="w-6 flex-none text-[11px] text-muted">{entry?.seed ?? ''}</span>
      <span className={cn('min-w-0 flex-1 truncate text-sm', entry ? 'font-semibold' : 'text-muted', won && 'font-bold', mine && 'text-yellow')}>{name}</span>
      <span className={cn('w-8 flex-none text-right text-sm', won ? 'font-bold' : 'text-chalk-muted')}>{score ?? (won ? 'W' : '–')}</span>
    </div>
  )
}

export function MatchCard({ m, myEntryId, href }: { m: BracketMatch; myEntryId?: string | null; href?: string | null }) {
  const badge = matchBadge(m)
  const mine = involves(m, myEntryId)
  const label = `${m.roundLabel}, match ${m.position}: ${m.a?.name ?? 'TBD'} against ${m.b?.name ?? 'TBD'}${m.scoreA != null && m.scoreB != null ? `, ${m.scoreA} to ${m.scoreB}` : ''}${badge ? `, ${badge.label}` : ''}`
  const body = (
    <>
      <Side entry={m.a} slot={m.slotA} score={m.scoreA} won={!!m.winnerEntryId && m.winnerEntryId === m.a?.id} mine={!!myEntryId && m.a?.id === myEntryId} />
      <div className="h-px bg-line" />
      <Side entry={m.b} slot={m.slotB} score={m.scoreB} won={!!m.winnerEntryId && m.winnerEntryId === m.b?.id} mine={!!myEntryId && m.b?.id === myEntryId} />
      {(badge || (href && mine)) && (
        <div className="flex min-h-9 items-center justify-between gap-2 border-t border-line px-3 py-1.5">
          {badge ? <Chip tone={badge.tone} pulse={badge.tone === 'live'} className="px-2 py-1 text-[10px]">{badge.label}</Chip> : <span />}
          {href && mine && <span className="text-xs font-bold uppercase tracking-[0.04em] text-yellow">Match room</span>}
        </div>
      )}
    </>
  )
  const frame = cn('block min-w-0 border bg-graphite', mine ? 'border-yellow' : 'border-line')
  return href && mine
    ? <Link href={href} aria-label={`${label}. Open your match room`} data-match={m.id} data-mine className={cn(frame, 'ink-focus hover:border-yellow')}>{body}</Link>
    : <article aria-label={label} data-match={m.id} data-mine={mine || undefined} className={frame}>{body}</article>
}

export function StandingsTable({ rows, myEntryId, title }: { rows: Standing[]; myEntryId?: string | null; title?: string }) {
  return (
    <div className="min-w-0 border border-line bg-graphite">
      {title && <div className="border-b border-line px-3 py-2 text-xs font-bold uppercase tracking-[0.14em] text-muted">{title}</div>}
      <table className="tabular w-full table-fixed text-sm">
        <thead>
          <tr className="text-left text-[11px] uppercase tracking-[0.08em] text-muted">
            <th scope="col" className="w-8 px-3 py-2 font-semibold">#</th>
            <th scope="col" className="px-1 py-2 font-semibold">Player</th>
            <th scope="col" className="w-9 py-2 text-right font-semibold"><abbr title="Played">P</abbr></th>
            <th scope="col" className="w-9 py-2 text-right font-semibold"><abbr title="Wins">W</abbr></th>
            <th scope="col" className="w-9 py-2 text-right font-semibold"><abbr title="Losses">L</abbr></th>
            <th scope="col" className="w-12 py-2 pr-3 text-right font-semibold"><abbr title="Score difference">+/−</abbr></th>
          </tr>
        </thead>
        <tbody>
          {rows.map(r => {
            const diff = r.scoreFor - r.scoreAgainst
            return (
              <tr key={r.entry.id} className={cn('border-t border-line', r.entry.id === myEntryId && 'text-yellow')}>
                <td className="px-3 py-2.5">{r.position}</td>
                <td className="truncate px-1 py-2.5 font-semibold">{r.entry.name}</td>
                <td className="py-2.5 text-right">{r.played}</td>
                <td className="py-2.5 text-right">{r.wins}</td>
                <td className="py-2.5 text-right">{r.losses}</td>
                <td className="py-2.5 pr-3 text-right">{diff > 0 ? `+${diff}` : diff < 0 ? `−${Math.abs(diff)}` : '0'}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

function Rounds({ matches, myEntryId, matchHref }: { matches: BracketMatch[]; myEntryId?: string | null; matchHref?: (m: BracketMatch) => string | null }) {
  const rounds = useMemo(() => [...new Set(matches.map(m => m.round))].sort((a, b) => a - b), [matches])
  const [round, setRound] = useState(() => initialRound(matches, myEntryId))
  const labelOf = (r: number) => matches.find(m => m.round === r)?.roundLabel ?? `Round ${r}`
  const column = (r: number) => (
    <ol className="flex min-w-0 flex-col gap-2" aria-label={labelOf(r)}>
      {matches.filter(m => m.round === r).sort((a, b) => a.position - b.position).map(m => (
        <li key={m.id}><MatchCard m={m} myEntryId={myEntryId} href={matchHref?.(m)} /></li>
      ))}
    </ol>
  )
  const current = rounds.includes(round) ? round : rounds[0]
  return (
    <>
      {/* Phones and tablets: one round at a time. */}
      <div className="flex flex-col gap-3 lg:hidden">
        {rounds.length > 1 && <FilterChips label="Round" value={String(current)} onChange={v => setRound(Number(v))} options={rounds.map(r => ({ value: String(r), label: labelOf(r) }))} />}
        {column(current)}
      </div>
      {/* Desktop: every round side by side; the bracket scrolls inside its frame, never the page. */}
      <div className="hidden overflow-x-auto pb-2 lg:block">
        <div className="grid gap-4" style={{ gridTemplateColumns: `repeat(${rounds.length}, minmax(220px, 1fr))` }}>
          {rounds.map(r => (
            <div key={r} className="flex min-w-0 flex-col gap-2">
              <h4 className="text-xs font-bold uppercase tracking-[0.14em] text-muted">{labelOf(r)}</h4>
              <div className="flex flex-1 flex-col justify-around">{column(r)}</div>
            </div>
          ))}
        </div>
      </div>
    </>
  )
}

/** The whole bracket: champion, standings (round robin and groups), then each section's rounds. */
export default function BracketView({ bracket, matchHref }: { bracket: Bracket; matchHref?: (m: BracketMatch) => string | null }) {
  const myEntryId = bracket.myEntryId
  const sections = useMemo(() => sectionOrder.filter(s => bracket.matches.some(m => m.section === s)), [bracket.matches])
  const [picked, setPicked] = useState<string | null>(null)
  const preferred = sections.find(s => bracket.matches.some(m => m.section === s && active.has(m.status) && involves(m, myEntryId)))
    ?? sections.find(s => bracket.matches.some(m => m.section === s && active.has(m.status)))
    ?? sections[0]
  const section = picked && sections.includes(picked) ? picked : preferred
  const groups = [...new Set(bracket.standings.map(s => s.group ?? 0))].sort((a, b) => a - b)

  return (
    <div className="flex min-w-0 flex-col gap-4" data-bracket>
      {bracket.champion && (
        <div role="status" className="flex min-h-14 items-center gap-3 border-2 border-yellow bg-graphite px-4 py-3">
          <span className="text-xs font-bold uppercase tracking-[0.14em] text-yellow">Champion</span>
          <span className="ink-display min-w-0 truncate text-2xl">{bracket.champion.name}</span>
        </div>
      )}
      {myEntryId && <p className="text-xs text-chalk-muted">Your matches are outlined in yellow.</p>}
      {bracket.standings.length > 0 && (
        <div className="grid gap-3 md:grid-cols-2">
          {groups.map(g => (
            <StandingsTable key={g} rows={bracket.standings.filter(s => (s.group ?? 0) === g)} myEntryId={myEntryId} title={g ? `Group ${String.fromCharCode(64 + g)}` : 'Standings'} />
          ))}
        </div>
      )}
      {sections.length > 1 && (
        <FilterChips label="Bracket section" value={section} onChange={setPicked} options={sections.map(s => ({ value: s, label: sectionLabel[s] ?? s }))} />
      )}
      {section && <Rounds key={section} matches={bracket.matches.filter(m => m.section === section)} myEntryId={myEntryId} matchHref={matchHref} />}
    </div>
  )
}
