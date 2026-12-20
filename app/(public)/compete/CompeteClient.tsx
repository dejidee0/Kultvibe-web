'use client'

import { useState } from 'react'
import Link from 'next/link'
import { FilterChips } from '@/components/ui/Chip'
import { EmptyState, ErrorState, Skeleton } from '@/components/ui/States'
import { TournamentCard, formatLabel, tournamentState } from '@/components/site/Cards'
import { useStatThreshold } from '@/lib/auth/session'
import { entriesCopy } from '@/lib/figures'
import { Eyebrow, Gutter, SceneTile, Stat, TileChip } from '@/components/site/Kit'
import { formatDate } from '@/components/site/Player'
import { WaitlistButton } from '@/components/site/GetInEarly'
import { useTournaments } from '@/lib/api/queries'
import { brand } from '@/lib/brand'
import { scene } from '@/lib/media'
import { cn } from '@/lib/cn'

// Reference: CompeteMobile / CompeteDesktop. Real tournaments from /api/tournaments.
// Registration is free in this phase; entry fees and prize money arrive with the wallet.

const gameFilters = [{ value: 'all', label: 'All games' }, ...brand.games.map(g => ({ value: g, label: g }))]
const selectClass = 'ink-focus min-h-12 rounded-ink border border-line bg-graphite px-3.5 text-base font-semibold text-chalk focus:border-yellow focus:outline-none sm:text-sm'

export default function CompeteClient() {
  const [game, setGame] = useState('all')
  const [status, setStatus] = useState('open')
  const [city, setCity] = useState('all')
  const [page, setPage] = useState(1)
  const { data, isLoading, isError, refetch } = useTournaments({ game: game === 'all' ? undefined : game, status, city: city === 'all' ? undefined : city, page, pageSize: 13 })
  const list = data?.items ?? []
  const featured = page === 1 ? list[0] : undefined
  const entriesMin = useStatThreshold('TournamentEntries')
  const rest = page === 1 ? list.slice(1) : list
  const openCount = useTournaments({ status: 'open', pageSize: 1 }).data?.total

  return (
    <>
      <Gutter className="flex flex-col gap-6 pb-6 pt-10 lg:flex-row lg:items-end lg:justify-between lg:pb-8 lg:pt-16">
        <div>
          <Eyebrow>Compete</Eyebrow>
          <h1 className="ink-display mt-2 text-[48px] xs:text-[60px] lg:text-[120px]">Tournaments</h1>
        </div>
        <div className="flex gap-7 lg:gap-12">
          <Stat value={openCount ?? '—'} label="Open now" />
          <Stat value="Free" label="Entry" />
          <Stat value={brand.games.length} label="Games" />
        </div>
      </Gutter>

      <Gutter className="flex flex-col gap-3 pb-6 lg:pb-8">
        <FilterChips label="Filter by game" options={gameFilters} value={game} onChange={v => { setGame(v); setPage(1) }} />
        <div className="flex flex-col gap-2 sm:flex-row">
          <label><span className="sr-only">Status</span>
            <select value={status} onChange={e => { setStatus(e.target.value); setPage(1) }} className={cn(selectClass, 'w-full sm:w-auto')}>
              <option value="open">Open for registration</option><option value="upcoming">Upcoming and in progress</option><option value="completed">Finished</option><option value="all">Any status</option>
            </select>
          </label>
          <label><span className="sr-only">City</span>
            <select value={city} onChange={e => { setCity(e.target.value); setPage(1) }} className={cn(selectClass, 'w-full sm:w-auto')}>
              <option value="all">Any city</option>{brand.cities.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </label>
        </div>
      </Gutter>

      {isLoading ? (
        <Gutter className="grid gap-4 pb-16 sm:grid-cols-2 lg:grid-cols-3">{[0, 1, 2].map(i => <Skeleton key={i} className="h-64" label="Loading tournaments" />)}</Gutter>
      ) : isError ? (
        <Gutter className="pb-16"><ErrorState body="We could not load tournaments." action={{ label: 'Try again', onClick: () => void refetch() }} /></Gutter>
      ) : list.length === 0 ? (
        <Gutter className="pb-16">
          {game === 'all' && status === 'open' && city === 'all' ? (
            <div data-founders-cup-coming className="ink-cut-md grid overflow-hidden border border-line bg-graphite lg:grid-cols-[1fr_1.1fr]">
              <SceneTile src={scene(0)} cut="none" className="h-[180px] lg:h-full lg:min-h-[320px]" sizes="(min-width: 1024px) 45vw, 100vw">
                <TileChip tone="brand" className="absolute left-3 top-3">Coming soon</TileChip>
              </SceneTile>
              <div className="flex flex-col gap-3 p-5 lg:gap-4 lg:p-8">
                <div className="text-xs font-bold uppercase tracking-[0.14em] text-yellow">{brand.foundersCup.eyebrow}</div>
                <h2 className="ink-display text-[36px] leading-none lg:text-[56px]">{brand.foundersCup.comingTitle}</h2>
                <p className="text-base leading-normal text-chalk-muted">{brand.foundersCup.comingBody}</p>
                <div className="mt-auto pt-2"><WaitlistButton>{brand.cta.joinWaitlist}</WaitlistButton></div>
              </div>
            </div>
          ) : (
            <EmptyState title="No tournaments match" body="Try another game, city or status." />
          )}
        </Gutter>
      ) : (
        <Gutter className="flex flex-col gap-5 pb-14 lg:gap-6 lg:pb-[88px]">
          {featured && (
            <Link href={`/compete/${featured.id}`} className="ink-focus group grid overflow-hidden border border-line bg-graphite lg:grid-cols-[1.2fr_1fr]">
              <SceneTile src={scene(0)} cut="none" className="h-[200px] lg:h-full lg:min-h-[360px]" sizes="(min-width: 1024px) 55vw, 100vw" priority>
                <TileChip tone="brand" className="absolute left-3 top-3">Featured</TileChip>
              </SceneTile>
              <div className="flex flex-col gap-4 p-5 lg:p-8">
                <div className="text-xs font-bold uppercase tracking-[0.14em] text-muted">{featured.game} · {formatLabel(featured.format)}{featured.city ? ` · ${featured.city}` : ''}</div>
                <h2 className="ink-display text-[36px] lg:text-[56px]">{featured.title}</h2>
                <dl className="tabular grid grid-cols-2 gap-3 sm:grid-cols-3">
                  <div><dt className="text-xs text-muted">Prize</dt><dd className="text-lg font-bold lg:text-xl">{featured.prizeDescription || '—'}</dd></div>
                  <div><dt className="text-xs text-muted">Entry</dt><dd className="ink-display text-2xl lg:text-[32px]">Free</dd></div>
                  <div><dt className="text-xs text-muted">Starts</dt><dd className="ink-display text-2xl lg:text-[32px]">{formatDate(featured.startsAt)}</dd></div>
                </dl>
                <div className="tabular text-sm text-chalk-muted">{entriesCopy(featured, entriesMin).taken} · {tournamentState(featured).label}</div>
                <span className="ink-arena-cut mt-auto inline-flex min-h-12 w-fit items-center bg-yellow pl-6 pr-9 text-sm font-bold uppercase tracking-[0.04em] text-ink">View tournament</span>
              </div>
            </Link>
          )}

          {rest.length > 0 && (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
              {rest.map((t, i) => <TournamentCard key={t.id} t={t} index={i + 1} entriesMin={entriesMin} />)}
            </div>
          )}
          {(data?.totalPages ?? 1) > 1 && (
            <div className="flex items-center justify-between gap-3">
              <button type="button" disabled={page <= 1} onClick={() => setPage(p => p - 1)} className="ink-focus min-h-12 rounded-ink border border-line px-4 text-sm font-bold uppercase disabled:opacity-40">Previous</button>
              <span className="tabular text-sm text-muted">Page {page} of {data?.totalPages}</span>
              <button type="button" disabled={page >= (data?.totalPages ?? 1)} onClick={() => setPage(p => p + 1)} className="ink-focus min-h-12 rounded-ink border border-line px-4 text-sm font-bold uppercase disabled:opacity-40">Next</button>
            </div>
          )}
        </Gutter>
      )}
    </>
  )
}
