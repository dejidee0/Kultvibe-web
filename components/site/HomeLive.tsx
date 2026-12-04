'use client'

import Link from 'next/link'
import { useLeaderboard, useTournaments } from '@/lib/api/queries'
import { brand } from '@/lib/brand'
import { scene, tierLabel } from '@/lib/media'
import { Meter, SceneTile, TileChip } from './Kit'
import { formatDate, PlayerName } from './Player'
import { WaitlistButton } from './GetInEarly'

// Home page blocks that show real data: the next open tournament and the top four players.

export function FeaturedTournament() {
  const { data, isLoading } = useTournaments({ status: 'upcoming', pageSize: 1 })
  const t = data?.items[0]
  const shell = 'ink-cut-md flex flex-col gap-2.5 bg-chalk p-3.5 pb-5 text-ink lg:ink-cut-lg lg:gap-3.5 lg:p-5'
  if (isLoading) return <div className={shell} aria-busy="true"><div className="h-[170px] animate-pulse bg-cream-line lg:h-[300px]" /><div className="h-10 w-2/3 animate-pulse bg-cream-line" /></div>
  if (!t) {
    return (
      <div className={shell}>
        <SceneTile src={scene(0)} cut="none" className="h-[170px] lg:h-[300px]" sizes="(min-width: 1024px) 40vw, 100vw">
          <TileChip tone="brand" className="absolute left-2.5 top-2.5 lg:left-3.5 lg:top-3.5">Coming soon</TileChip>
        </SceneTile>
        <div className="ink-display text-[30px] lg:text-[40px]">First tournaments open soon</div>
        <p className="text-sm font-semibold lg:text-[15px]">Free entry. Ranks from Gravel to Arena King.</p>
        <WaitlistButton variant="dark" size="md">{brand.cta.joinWaitlist}</WaitlistButton>
      </div>
    )
  }
  return (
    <Link href={`/compete/${t.id}`} className={`ink-focus group ${shell}`}>
      <SceneTile src={scene(0)} cut="none" className="h-[170px] lg:h-[300px]" sizes="(min-width: 1024px) 40vw, 100vw">
        <TileChip tone="brand" className="absolute left-2.5 top-2.5 lg:left-3.5 lg:top-3.5">{brand.home.featuredLabel}</TileChip>
      </SceneTile>
      <div className="ink-display text-[30px] lg:text-[40px]">{t.title}</div>
      <div className="tabular flex flex-wrap justify-between gap-x-3 text-sm font-semibold lg:text-[15px]">
        <span>{t.game} · Free entry</span><span>Starts {formatDate(t.startsAt)}</span>
      </div>
      <Meter value={(t.registeredCount / Math.max(1, t.capacity)) * 100} label={`${t.registeredCount} of ${t.capacity} places taken`} />
      <div className="tabular text-xs text-faint lg:text-[13px]">{t.registeredCount} of {t.capacity} places taken</div>
    </Link>
  )
}

export function TopPlayers() {
  const { data, isLoading } = useLeaderboard({ period: 'all', pageSize: 4 })
  const rows = data?.items ?? []
  if (isLoading) return <div className="flex flex-col gap-2.5">{[0, 1, 2, 3].map(i => <div key={i} className="h-12 animate-pulse bg-graphite" />)}</div>
  if (!rows.length) return <p className="bg-graphite px-4 py-5 text-sm text-chalk-muted">No ranked players yet. The first recorded matches put names here.</p>
  return (
    <ol className="flex flex-col gap-2.5">
      {rows.map(p => (
        <li key={p.player.handle} className="flex min-h-12 items-center gap-3 bg-graphite px-3.5 py-3 lg:gap-4 lg:px-4 lg:py-3.5">
          <span className="ink-display tabular w-6 text-2xl text-yellow lg:w-9 lg:text-[28px]">{p.position}</span>
          <PlayerName player={p.player} badge="compact" className="flex-1 text-[15px] lg:text-base" />
          <span className="hidden text-xs font-bold uppercase tracking-[0.06em] text-muted lg:inline">{tierLabel(p.tier ?? 'Gravel')}</span>
          <span className="tabular text-[15px] font-bold lg:w-24 lg:text-right">{p.elo.toLocaleString('en-NG')}</span>
        </li>
      ))}
    </ol>
  )
}
