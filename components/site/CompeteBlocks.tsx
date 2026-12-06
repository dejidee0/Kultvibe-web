'use client'

import { EmptyState, ErrorState, Skeleton } from '@/components/ui/States'
import { TileChip } from './Kit'
import { PlayerName, formatDate } from './Player'
import type { Achievement, MatchSummary } from '@/lib/api/client'
import { useCityRivalry } from '@/lib/api/queries'
import { rankTiers } from '@/lib/media'
import { brand } from '@/lib/brand'
import { cn } from '@/lib/cn'

// Compete blocks shared by the public profile, leaderboards and the dashboard.

function Loading() {
  return <div className="flex flex-col gap-2">{[0, 1, 2, 3, 4].map(i => <Skeleton key={i} className="h-14" label="Loading" />)}</div>
}

/** Percent of the way from this tier's floor to the next tier. */
export function tierProgress(tier: string | null | undefined, elo: number, next: number | null | undefined) {
  if (!next) return 100
  const floor = rankTiers.find(t => t.key === tier)?.min ?? 0
  return Math.max(0, Math.min(100, ((elo - floor) / Math.max(1, next - floor)) * 100))
}

export function MatchList({ matches, me }: { matches: MatchSummary[]; me: string | null | undefined }) {
  const rows = matches.filter(m => !m.isReversal)
  if (!rows.length) return <EmptyState title="No matches yet" body="Recorded tournament matches appear here." />
  return (
    <ol className="flex flex-col gap-2">
      {rows.map(m => {
        const meIsA = m.playerA.handle?.toLowerCase() === me?.toLowerCase()
        const opponent = meIsA ? m.playerB : m.playerA
        const won = m.winnerHandle?.toLowerCase() === me?.toLowerCase()
        const delta = meIsA ? m.deltaA : m.deltaB
        const score = m.scoreA != null && m.scoreB != null ? (meIsA ? `${m.scoreA}–${m.scoreB}` : `${m.scoreB}–${m.scoreA}`) : null
        return (
          <li key={m.id} className={cn('flex min-h-14 items-center gap-3 bg-graphite px-4 py-3', m.reversed && 'opacity-60')}>
            <TileChip tone={m.reversed ? 'dark' : won ? 'brand' : 'dark'}>{m.reversed ? 'Void' : won ? 'Win' : 'Loss'}</TileChip>
            <div className="min-w-0 flex-1">
              <div className="flex min-w-0 items-center gap-1 text-sm"><span className="flex-none text-muted">vs</span><PlayerName player={opponent} badge="compact" /></div>
              <div className="truncate text-xs text-muted">{m.game}{score ? ` · ${score}` : ''}{m.reversed ? ' · result corrected' : ''}</div>
            </div>
            <div className="tabular flex-none text-right text-xs text-muted">
              {!m.reversed && <div className={cn('font-bold', delta > 0 ? 'text-yellow' : 'text-chalk-muted')}>{delta > 0 ? '+' : delta < 0 ? '−' : ''}{Math.abs(delta)} ELO</div>}
              <div>{formatDate(m.playedAt)}</div>
            </div>
          </li>
        )
      })}
    </ol>
  )
}

export function AchievementGrid({ items }: { items: Achievement[] }) {
  if (!items.length) return <EmptyState title="No achievements yet" body="Achievements unlock from recorded matches, streaks and referrals." />
  return (
    <ul className="grid grid-cols-1 gap-3 xs:grid-cols-2 lg:grid-cols-4">
      {items.map(a => (
        <li key={a.key} className={cn('flex flex-col gap-2 border bg-graphite p-4', a.completed ? 'border-yellow' : 'border-line')}>
          <svg aria-hidden width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={a.completed ? '#FFD800' : '#6E6E6A'} strokeWidth="1.5"><path d="M8 4h8v5a4 4 0 01-8 0zM8 6H4v2a4 4 0 004 4M16 6h4v2a4 4 0 01-4 4M12 13v4M8 21h8M10 17h4" /></svg>
          <div className="font-bold">{a.name}</div>
          <div className="text-xs text-muted">{a.description}</div>
          {!a.completed && a.target > 1 && <div className="h-1.5 bg-line"><div className="h-full bg-yellow" style={{ width: `${Math.min(100, (a.progress / a.target) * 100)}%` }} /></div>}
          <div className="tabular mt-auto text-[11px] font-bold uppercase tracking-[0.08em] text-faint">
            {a.completed ? `Earned ${a.completedAt ? formatDate(a.completedAt) : ''}` : `${a.progress} / ${a.target}`}
            {a.completed && a.rewardDescription && <span className="block normal-case tracking-normal">{a.rewardDescription}{a.rewardStatus === 'Pending' ? ' · reward pending' : ''}</span>}
          </div>
        </li>
      ))}
    </ul>
  )
}

/** K12: which city gained the most ELO this week (Monday 00:00 Lagos time). */
export function CityRivalryBoard({ compact = false }: { compact?: boolean }) {
  const { data, isLoading, isError, refetch } = useCityRivalry()
  if (isLoading) return <Loading />
  if (isError) return <ErrorState body="We could not load the city board." action={{ label: 'Try again', onClick: () => void refetch() }} />
  // Every city shows, with zeros, even before anyone from it has played.
  const fromApi = data?.cities ?? []
  const missing = brand.cities.filter(name => name !== 'Other' && !fromApi.some(c => c.city === name))
  const cities = [...fromApi, ...missing.map((city, i) => ({ position: fromApi.length + i + 1, city, eloGained: 0, players: 0 }))]
  const top = Math.max(1, ...cities.map(c => c.eloGained))
  const quiet = cities.every(c => c.eloGained === 0)
  return (
    <div className="flex flex-col gap-3">
      {!compact && <p className="text-sm text-chalk-muted">ELO gained by each city&apos;s players since Monday. Every win adds to your city&apos;s total.</p>}
      <ol className="flex flex-col gap-2">
        {cities.map(c => (
          <li key={c.city} className="tabular flex min-h-14 items-center gap-3 bg-graphite px-4 py-2">
            <span className="ink-display w-7 text-2xl text-yellow">{c.position}</span>
            <div className="min-w-0 flex-1">
              <div className="flex items-baseline justify-between gap-2"><span className="truncate font-bold">{c.city}</span><span className="font-bold">{c.eloGained > 0 ? `+${c.eloGained.toLocaleString('en-NG')}` : '0'}</span></div>
              <div className="mt-1.5 h-1.5 bg-line"><div className="h-full bg-yellow" style={{ width: `${(Math.max(0, c.eloGained) / top) * 100}%` }} /></div>
              <div className="mt-1 text-xs text-muted">{c.players} {c.players === 1 ? 'player' : 'players'} gained this week</div>
            </div>
          </li>
        ))}
      </ol>
      {quiet && <p className="text-xs text-faint">No ranked matches yet this week. The first win puts a city on the board.</p>}
    </div>
  )
}

