'use client'

import { useMemo, useState } from 'react'
import Image from 'next/image'
import { FilterChips } from '@/components/ui/Chip'
import { EmptyState } from '@/components/ui/States'
import { CreatorTile, GameTile, StreamTile, TournamentCard } from '@/components/site/Cards'
import { useStatThreshold } from '@/lib/auth/session'
import { Gutter, SectionHead } from '@/components/site/Kit'
import { creatorsData } from '@/lib/creatorsData'
import { brand } from '@/lib/brand'
import { heroImages } from '@/lib/media'
import { streamsData } from '@/lib/streamsData'
import { useTournaments } from '@/lib/api/queries'

// Reference: DiscoverMobile / DiscoverDesktop. Search and chips filter the sample data on this page.

const filters = [
  { value: 'all', label: 'For you' },
  { value: 'tournaments', label: 'Tournaments' },
  { value: 'live', label: 'Live' },
  { value: 'creators', label: 'Creators' },
  { value: 'game:CS2', label: 'CS2' },
  { value: 'game:FC 26', label: 'FC 26' },
  { value: 'game:PUBG Mobile', label: 'PUBG Mobile' },
]

const games = [
  { name: 'CS2', match: 'CS2' }, { name: 'FC 26', match: 'FC 26' }, { name: 'PUBG Mobile', match: 'PUBG Mobile' },
  { name: 'CODM', match: 'COD Mobile' }, { name: 'Free Fire', match: 'Free Fire' }, { name: 'Tekken 8', match: 'Tekken' },
]

const matches = (text: string, q: string) => text.toLowerCase().includes(q)

export default function DiscoverClient() {
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('all')
  const q = query.trim().toLowerCase()
  const game = filter.startsWith('game:') ? filter.slice(5) : null
  const show = (section: string) => filter === 'all' || filter === section || game !== null

  const tournamentGame = game && (brand.games as readonly string[]).includes(game) ? game : undefined
  const entriesMin = useStatThreshold('TournamentEntries')
  const { data: openTournaments } = useTournaments({ status: 'upcoming', game: tournamentGame, pageSize: 12 })
  const tournaments = (openTournaments?.items ?? [])
    .filter(t => (!game || tournamentGame || (t.game ?? '').includes(game)) && (!q || matches(`${t.title} ${t.game}`, q))).slice(0, 3)
  const live = useMemo(() => streamsData
    .filter(s => s.isLive && (!game || s.game.includes(game)) && (!q || matches(`${s.streamer} ${s.title} ${s.game}`, q))).slice(0, 4), [game, q])
  const creators = useMemo(() => creatorsData
    .filter(c => (!game || c.game.includes(game)) && (!q || matches(`${c.name} ${c.game} ${c.city}`, q))).slice(0, 4), [game, q])
  const streamIds = new Set(streamsData.map(s => s.id))
  const nothing = tournaments.length + live.length + creators.length === 0

  return (
    <>
      <section className="relative overflow-hidden">
        <Image src={heroImages.arena} alt="" fill priority sizes="100vw" className="object-cover" />
        <div aria-hidden className="absolute inset-0 bg-[linear-gradient(180deg,rgba(12,12,13,.55),#0C0C0D_85%)] lg:bg-[linear-gradient(90deg,#0C0C0D_30%,rgba(12,12,13,.55)_70%,rgba(12,12,13,.85))]" />
        <Gutter className="relative flex flex-col gap-5 pb-6 pt-16 lg:gap-8 lg:pb-10 lg:pt-24">
          <h1 className="ink-display text-[72px] lg:text-[112px]">Discover</h1>
          <form role="search" onSubmit={e => e.preventDefault()}>
            <label htmlFor="discover-search" className="sr-only">Search</label>
            <input id="discover-search" type="search" value={query} onChange={e => setQuery(e.target.value)}
              placeholder="Search players, creators, tournaments, games"
              className="min-h-14 w-full rounded-ink border border-line bg-graphite px-5 text-base font-medium text-chalk placeholder:text-faint focus:border-yellow focus:outline-none lg:text-[17px]" />
          </form>
        </Gutter>
      </section>

      <Gutter className="pb-8 lg:pb-10">
        <FilterChips label="Filter discover" options={filters} value={filter} onChange={setFilter} />
      </Gutter>

      {nothing && (
        <Gutter className="pb-16"><EmptyState title="Nothing matches" body="Try another name, game or filter." /></Gutter>
      )}

      {show('tournaments') && tournaments.length > 0 && (
        <section aria-labelledby="d-tournaments" className="pb-12 lg:pb-14">
          <Gutter><SectionHead size="sm" title={<span id="d-tournaments">Tournaments closing soon</span>} href="/compete" linkLabel="See all" /></Gutter>
          <div className="no-scrollbar mx-auto mt-4 flex max-w-[1440px] snap-x snap-mandatory gap-4 overflow-x-auto px-5 md:px-10 lg:grid lg:grid-cols-3 lg:gap-5 lg:overflow-visible desk:px-20">
            {tournaments.map((t, i) => <TournamentCard key={t.id} t={t} index={i} entriesMin={entriesMin} className="w-[280px] flex-none snap-start lg:w-auto" />)}
          </div>
        </section>
      )}

      {show('live') && live.length > 0 && (
        <section aria-labelledby="d-live" className="pb-12 lg:pb-14">
          <Gutter>
            <SectionHead size="sm" title={<span id="d-live">Live now</span>} href="/streams" linkLabel="See all" />
            <div className="mt-4 grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-5">
              {live.map((s, i) => <StreamTile key={s.id} s={s} index={i} size="sm" />)}
            </div>
          </Gutter>
        </section>
      )}

      {show('creators') && creators.length > 0 && (
        <section aria-labelledby="d-creators" className="pb-12 lg:pb-14">
          <Gutter>
            <SectionHead size="sm" title={<span id="d-creators">Creators to follow</span>} href="/creators" linkLabel="See all" />
            <div className="mt-4 grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-5">
              {creators.map(c => <CreatorTile key={c.id} name={c.name} followers={c.followers} href={streamIds.has(c.id) ? `/streams/${c.id}` : '/creators'} />)}
            </div>
          </Gutter>
        </section>
      )}

      {filter === 'all' && !q && (
        <section aria-labelledby="d-games" className="pb-16 lg:pb-[88px]">
          <Gutter>
            <SectionHead size="sm" title={<span id="d-games">Browse by game</span>} />
            <div className="mt-4 grid grid-cols-3 gap-3 lg:grid-cols-6">
              {games.map((g, i) => <GameTile key={g.name} name={g.name} index={i} href="/compete" />)}
            </div>
          </Gutter>
        </section>
      )}
      <Gutter className="pb-10"><p className="text-xs text-faint">Preview: streams and creators on this page are sample data. Tournaments are real.</p></Gutter>
    </>
  )
}
