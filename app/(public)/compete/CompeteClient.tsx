'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { FilterChips } from '@/components/ui/Chip'
import { EmptyState } from '@/components/ui/States'
import { TournamentCard } from '@/components/site/Cards'
import { Eyebrow, Gutter, SceneTile, Stat, TileChip } from '@/components/site/Kit'
import { scene } from '@/lib/media'
import { tournamentsData } from '@/lib/tournamentsData'
import { cn } from '@/lib/cn'

// Reference: CompeteMobile / CompeteDesktop.

const gameFilters = [
  { value: 'all', label: 'All games' },
  { value: 'CS2', label: 'CS2' },
  { value: 'EA FC', label: 'FC 26' },
  { value: 'PUBG', label: 'PUBG Mobile' },
  { value: 'COD Mobile', label: 'Call of Duty Mobile' },
  { value: 'Free Fire', label: 'Free Fire' },
  { value: 'Tekken', label: 'Tekken 8' },
]

const naira = (value: string) => Number(value.replace(/[^\d]/g, '')) || 0

const selectClass = 'ink-focus min-h-12 rounded-ink border border-line bg-graphite px-3.5 text-sm font-semibold text-chalk focus:border-yellow focus:outline-none'

export default function CompeteClient() {
  const [game, setGame] = useState('all')
  const [query, setQuery] = useState('')
  const [entry, setEntry] = useState('any')
  const [sort, setSort] = useState('soon')

  const list = useMemo(() => {
    const q = query.trim().toLowerCase()
    const filtered = tournamentsData.filter(t =>
      (game === 'all' || t.game.includes(game)) &&
      (!q || `${t.name} ${t.game}`.toLowerCase().includes(q)) &&
      (entry === 'any' || (entry === 'free' ? t.entryFee === 'Free' : t.entryFee !== 'Free')))
    return [...filtered].sort((a, b) => sort === 'prize' ? naira(b.prize) - naira(a.prize) : Date.parse(a.startDate) - Date.parse(b.startDate))
  }, [game, query, entry, sort])

  const featured = list[0]
  const rest = list.slice(1, 13)
  const pools = tournamentsData.reduce((sum, t) => sum + naira(t.prize), 0)
  const gamesCount = new Set(tournamentsData.map(t => t.game)).size

  return (
    <>
      <Gutter className="flex flex-col gap-6 pb-6 pt-10 lg:flex-row lg:items-end lg:justify-between lg:pb-8 lg:pt-16">
        <div>
          <Eyebrow>Compete</Eyebrow>
          <h1 className="ink-display mt-2 text-[48px] xs:text-[60px] lg:text-[120px]">Tournaments</h1>
        </div>
        <div className="flex gap-7 lg:gap-12">
          <Stat value={tournamentsData.length} label="Open now" />
          <Stat value={`₦${(pools / 1_000_000).toFixed(1)}M`} label="In prize pools" />
          <Stat value={gamesCount} label="Games" />
        </div>
      </Gutter>

      <Gutter className="flex flex-col gap-3 pb-6 lg:pb-8">
        <FilterChips label="Filter by game" options={gameFilters} value={game} onChange={setGame} />
        <div className="flex flex-col gap-2 sm:flex-row">
          <label className="flex-1">
            <span className="sr-only">Search tournaments</span>
            <input type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder="Search tournaments"
              className="min-h-12 w-full rounded-ink border border-line bg-graphite px-4 text-base text-chalk placeholder:text-faint focus:border-yellow focus:outline-none" />
          </label>
          <label><span className="sr-only">Entry</span>
            <select value={entry} onChange={e => setEntry(e.target.value)} className={cn(selectClass, 'w-full sm:w-auto')}>
              <option value="any">Entry: Any</option><option value="free">Entry: Free</option><option value="paid">Entry: Paid</option>
            </select>
          </label>
          <label><span className="sr-only">Sort</span>
            <select value={sort} onChange={e => setSort(e.target.value)} className={cn(selectClass, 'w-full sm:w-auto')}>
              <option value="soon">Sort: Starting soon</option><option value="prize">Sort: Biggest prize</option>
            </select>
          </label>
        </div>
      </Gutter>

      {!featured ? (
        <Gutter className="pb-16"><EmptyState title="No tournaments match" body="Try another game or clear the search." /></Gutter>
      ) : (
        <Gutter className="flex flex-col gap-5 pb-14 lg:gap-6 lg:pb-[88px]">
          {/* Featured */}
          <Link href={`/compete/${featured.id}`} className="ink-focus group grid overflow-hidden border border-line bg-graphite lg:grid-cols-[1.2fr_1fr]">
            <SceneTile src={scene(0)} cut="none" className="h-[200px] lg:h-full lg:min-h-[360px]" sizes="(min-width: 1024px) 55vw, 100vw" priority>
              <TileChip tone="brand" className="absolute left-3 top-3">Featured</TileChip>
              <TileChip tone="dark" className="absolute right-3 top-3">Preview</TileChip>
            </SceneTile>
            <div className="flex flex-col gap-4 p-5 lg:p-8">
              <div className="text-xs font-bold uppercase tracking-[0.14em] text-muted">{featured.game} · {featured.format}</div>
              <h2 className="ink-display text-[36px] lg:text-[56px]">{featured.name}</h2>
              <dl className="tabular grid grid-cols-3 gap-3">
                <div><dt className="text-xs text-muted">Prize pool</dt><dd className="ink-display text-2xl lg:text-[32px]">{featured.prize}</dd></div>
                <div><dt className="text-xs text-muted">Entry</dt><dd className="ink-display text-2xl lg:text-[32px]">{featured.entryFee}</dd></div>
                <div><dt className="text-xs text-muted">Starts</dt><dd className="ink-display text-2xl lg:text-[32px]">{featured.startDate.replace(/, \d{4}$/, '')}</dd></div>
              </dl>
              <div className="tabular text-sm text-chalk-muted">{featured.totalSpots - featured.spotsLeft} of {featured.totalSpots} slots taken</div>
              <span className="ink-arena-cut mt-auto inline-flex min-h-12 w-fit items-center bg-yellow pl-6 pr-9 text-sm font-bold uppercase tracking-[0.04em] text-ink">View tournament</span>
            </div>
          </Link>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
            {rest.map((t, i) => <TournamentCard key={t.id} t={t} index={i + 1} status={t.entryFee === 'Free' ? 'Free' : 'Open'} />)}
          </div>
          <p className="text-xs text-faint">Sample data shown.</p>
        </Gutter>
      )}
    </>
  )
}
