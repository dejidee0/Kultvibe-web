'use client'

import { useState } from 'react'
import Link from 'next/link'
import { FilterChips } from '@/components/ui/Chip'
import Tabs from '@/components/ui/Tabs'
import { EmptyState, ErrorState, Skeleton } from '@/components/ui/States'
import { Eyebrow, Gutter, RankEmblem } from '@/components/site/Kit'
import { PlayerAvatar, PlayerName } from '@/components/site/Player'
import type { LeaderboardQuery, LeaderboardRow } from '@/lib/api/client'
import { useLeaderboard, useRecruiters, useTiers } from '@/lib/api/queries'
import { CityRivalryBoard } from '@/components/site/CompeteBlocks'
import { brand } from '@/lib/brand'
import { tierLabel } from '@/lib/media'
import { cn } from '@/lib/cn'

// Reference: LeaderMobile / LeaderDesktop, K12 (city rivalry). Real ratings from /api/leaderboards.

const periods = [{ value: 'weekly', label: 'This week' }, { value: 'monthly', label: 'This month' }, { value: 'all', label: 'All time' }]
const games = [{ value: 'all', label: 'All games' }, ...brand.games.map(g => ({ value: g, label: g }))]
const selectClass = 'ink-focus min-h-12 w-full rounded-ink border border-line bg-graphite px-3.5 text-base font-semibold text-chalk focus:border-yellow focus:outline-none sm:w-auto sm:text-sm'

function Loading() {
  return <div className="flex flex-col gap-2">{[0, 1, 2, 3, 4].map(i => <Skeleton key={i} className="h-14" label="Loading leaderboard" />)}</div>
}

function Podium({ rows }: { rows: LeaderboardRow[] }) {
  const order = [rows[1], rows[0], rows[2]]
  return (
    <ol className="grid grid-cols-3 items-end gap-2 lg:gap-6">
      {order.map(r => (
        <li key={r.player.handle} className={cn('flex min-w-0 flex-col items-center gap-2 border border-line bg-graphite px-2 pb-4 pt-5 text-center', r.position === 1 && 'border-yellow lg:pb-8 lg:pt-8')}>
          <PlayerAvatar player={r.player} size={r.position === 1 ? 64 : 48} />
          <PlayerName player={r.player} badge="compact" className="max-w-full flex-col justify-center gap-1 text-sm lg:text-base" />
          <div className="text-[10px] font-bold uppercase tracking-[0.08em] text-muted lg:text-xs">{tierLabel(r.tier ?? 'Gravel')}</div>
          <div className="tabular text-xs text-chalk-muted lg:text-sm">{r.elo.toLocaleString('en-NG')} ELO</div>
          <div className="ink-display text-[32px] text-yellow lg:text-[44px]">{r.position}</div>
        </li>
      ))}
    </ol>
  )
}


/** Empty board: the 8 tiers as a ladder (Arena King at the top), so the climb is visible before anyone is on it. */
function TierLadder() {
  const { data } = useTiers()
  const fallback = ['Gravel', 'CopperShield', 'IronFang', 'Savanna', 'Lion', 'Obsidian', 'DiamondFang', 'ArenaKing']
  const tiers = data?.length ? data : fallback.map((tier, i) => ({ tier, label: tierLabel(tier), minElo: i === 0 ? 0 : null }))
  return (
    <div data-tier-ladder className="flex flex-col gap-5">
      <div>
        <h2 className="ink-display text-[32px] leading-none lg:text-[44px]">{brand.boards.firstOnBoard}</h2>
        <p className="mt-2 max-w-[560px] text-sm text-chalk-muted lg:text-base">{brand.boards.firstOnBoardBody}</p>
      </div>
      <ol className="flex flex-col gap-2" aria-label="Rank tiers, highest first">
        {[...tiers].reverse().map((t, i) => (
          <li key={t.tier} className="flex min-h-14 items-center gap-3 bg-graphite px-4 py-2" style={{ marginLeft: `${Math.min(i, 7) * 4}%` }}>
            <RankEmblem tier={t.tier ?? 'Gravel'} size={36} />
            <span className="flex-1 font-bold">{t.label ?? tierLabel(t.tier ?? 'Gravel')}</span>
            {typeof t.minElo === 'number' && <span className="tabular text-sm text-muted">{t.minElo.toLocaleString('en-NG')}+ ELO</span>}
          </li>
        ))}
      </ol>
      <Link href="/compete" className="ink-focus inline-flex min-h-touch w-fit items-center font-bold text-yellow underline">Find a tournament</Link>
    </div>
  )
}
function PlayersBoard() {
  const [period, setPeriod] = useState<'weekly' | 'monthly' | 'all'>('all')
  const [game, setGame] = useState('all')
  const [place, setPlace] = useState('all')
  const [page, setPage] = useState(1)
  const scope: LeaderboardQuery['scope'] = place.startsWith('city:') ? 'city' : place.startsWith('region:') ? 'region' : 'global'
  const query: LeaderboardQuery = {
    period, game: game === 'all' ? undefined : game, scope, page, pageSize: 25,
    city: scope === 'city' ? place.slice(5) : undefined, region: scope === 'region' ? place.slice(7) : undefined,
  }
  const { data, isLoading, isError, refetch } = useLeaderboard(query)
  const rows = data?.items ?? []
  const podium = page === 1 && rows.length >= 3
  const showGain = period !== 'all'
  const reset = <T,>(set: (v: T) => void) => (v: T) => { set(v); setPage(1) }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3">
        <FilterChips label="Period" options={periods} value={period} onChange={reset(v => setPeriod(v as typeof period))} />
        <FilterChips label="Filter by game" options={games} value={game} onChange={reset(setGame)} />
        <label><span className="sr-only">Where</span>
          <select value={place} onChange={e => reset(setPlace)(e.target.value)} className={selectClass}>
            <option value="all">All of Nigeria</option>
            <optgroup label="City">{brand.cities.map(c => <option key={c} value={`city:${c}`}>{c}</option>)}</optgroup>
            <optgroup label="Region">{brand.regions.map(r => <option key={r} value={`region:${r}`}>{r}</option>)}</optgroup>
          </select>
        </label>
      </div>

      {isLoading ? <Loading /> : isError ? <ErrorState body="We could not load the leaderboard." action={{ label: 'Try again', onClick: () => void refetch() }} />
        : rows.length === 0 && page === 1 && game === 'all' && place === 'all' && period === 'all' ? <TierLadder />
        : rows.length === 0 ? <EmptyState title="No ranked players yet" body={period === 'all' ? 'Ranks appear here after the first recorded matches.' : 'Nobody has gained ELO in this period yet.'} action={{ label: 'Find a tournament', href: '/compete' }} />
        : (
          <>
            {podium && <Podium rows={rows.slice(0, 3)} />}
            <div className="overflow-x-auto">
              <table className="w-full min-w-[560px] border-collapse text-left text-sm">
                <thead>
                  <tr className="text-xs uppercase tracking-[0.1em] text-muted">
                    <th scope="col" className="py-3 pr-2 font-bold">#</th><th scope="col" className="py-3 font-bold">Player</th>
                    <th scope="col" className="py-3 font-bold">City</th><th scope="col" className="py-3 font-bold">Rank</th>
                    <th scope="col" className="py-3 text-right font-bold">ELO</th><th scope="col" className="py-3 text-right font-bold">W–L</th>
                    {showGain && <th scope="col" className="py-3 text-right font-bold">Gain</th>}
                  </tr>
                </thead>
                <tbody className="tabular">
                  {rows.slice(podium ? 3 : 0).map(r => (
                    <tr key={`${r.player.handle}-${r.game}`} className="border-t border-line">
                      <td className="py-3 pr-2 font-bold text-muted">{r.position}</td>
                      <td className="max-w-[220px] py-3"><span className="flex items-center gap-3"><PlayerAvatar player={r.player} /><PlayerName player={r.player} badge="compact" /></span></td>
                      <td className="py-3 text-muted">{r.city ?? '—'}</td>
                      <td className="py-3 text-xs font-bold uppercase tracking-[0.06em] text-muted">{tierLabel(r.tier ?? 'Gravel')}</td>
                      <td className="py-3 text-right font-bold">{r.elo.toLocaleString('en-NG')}</td>
                      <td className="py-3 text-right">{r.wins}–{r.losses}</td>
                      {showGain && <td className={cn('py-3 text-right font-bold', (r.periodGain ?? 0) > 0 ? 'text-yellow' : 'text-muted')}>{(r.periodGain ?? 0) > 0 ? '+' : (r.periodGain ?? 0) < 0 ? '−' : ''}{Math.abs(r.periodGain ?? 0)}</td>}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {(data?.totalPages ?? 1) > 1 && (
              <div className="flex items-center justify-between gap-3">
                <button type="button" disabled={page <= 1} onClick={() => setPage(p => p - 1)} className="ink-focus min-h-12 rounded-ink border border-line px-4 text-sm font-bold uppercase disabled:opacity-40">Previous</button>
                <span className="tabular text-sm text-muted">Page {page} of {data?.totalPages}</span>
                <button type="button" disabled={page >= (data?.totalPages ?? 1)} onClick={() => setPage(p => p + 1)} className="ink-focus min-h-12 rounded-ink border border-line px-4 text-sm font-bold uppercase disabled:opacity-40">Next</button>
              </div>
            )}
          </>
        )}
    </div>
  )
}

function RecruitersBoard() {
  const { data, isLoading, isError, refetch } = useRecruiters()
  if (isLoading) return <Loading />
  if (isError) return <ErrorState body="We could not load the recruiters board." action={{ label: 'Try again', onClick: () => void refetch() }} />
  const rows = data?.items ?? []
  if (!rows.length) return <EmptyState title="No recruiters yet" body="Share your referral link. Friends who join and verify count here." action={{ label: 'Get your link', href: '/dashboard/referrals' }} />
  return (
    <ol className="flex flex-col gap-2">
      {rows.map(r => (
        <li key={r.player.handle} className="tabular flex min-h-14 items-center gap-3 bg-graphite px-4">
          <span className="ink-display w-7 text-2xl text-yellow">{r.position}</span>
          <PlayerAvatar player={r.player} />
          <PlayerName player={r.player} badge="compact" className="flex-1" />
          <span className="flex-none text-sm text-muted">{r.converted} joined</span>
        </li>
      ))}
    </ol>
  )
}

export default function LeaderboardsClient() {
  const [board, setBoard] = useState('players')
  return (
    <Gutter className="pb-16 pt-10 lg:pb-[88px] lg:pt-16">
      <Eyebrow>Season 1</Eyebrow>
      <div className="mt-2 flex items-end justify-between gap-4">
        <h1 className="ink-display text-[44px] xs:text-[56px] lg:text-[120px]">Leaderboards</h1>
        <div className="hidden pb-4 lg:block"><RankEmblem tier="ArenaKing" size={56} /></div>
      </div>
      <div className="mt-6">
        <Tabs label="Leaderboard" value={board} onChange={setBoard} tabs={[
          { value: 'players', label: 'Players', content: <PlayersBoard /> },
          { value: 'cities', label: 'Cities', content: <CityRivalryBoard /> },
          { value: 'recruiters', label: 'Recruiters', content: <RecruitersBoard /> },
        ]} />
      </div>
    </Gutter>
  )
}
