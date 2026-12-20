import Image from 'next/image'
import Link from 'next/link'
import type { TournamentItem } from '@/lib/api/client'
import { entriesCopy, statBlocks } from '@/lib/figures'
import type { StreamData } from '@/lib/streamsData'
import { avatar, indexFor, scene } from '@/lib/media'
import { cn } from '@/lib/cn'
import { SceneTile, TileChip } from './Kit'
import { formatDate } from './Player'

// Tiles shared by Discover, Compete, Streams and the dashboard (board card patterns).

export function handleOf(name: string) {
  return name.replace(/^@/, '')
}

/** Human status for a tournament: what a player can do right now. */
export function tournamentState(t: Pick<TournamentItem, 'status' | 'registrationOpen' | 'registeredCount' | 'capacity' | 'registrationDeadline'>) {
  if (t.status === 'Cancelled') return { label: 'Cancelled', tone: 'dark' as const }
  if (t.status === 'Completed') return { label: 'Finished', tone: 'dark' as const }
  if (t.status === 'InProgress') return { label: 'In progress', tone: 'brand' as const }
  if (t.status === 'CheckIn') return { label: 'Check-in open', tone: 'brand' as const }
  if (t.status === 'Draft') return { label: 'Draft', tone: 'dark' as const }
  if (t.registrationOpen) return { label: 'Registration open', tone: 'brand' as const }
  if (t.registeredCount >= t.capacity) return { label: 'Full', tone: 'dark' as const }
  return { label: 'Registration closed', tone: 'dark' as const }
}

export const formatLabel = (format: string | null | undefined) => (format ?? '').replace(/([a-z])([A-Z])/g, '$1 $2')

/** Dark tournament card (DiscoverDesktop / CompeteDesktop) for a real tournament. */
export function TournamentCard({ t, index, className, entriesMin = statBlocks.TournamentEntries }: { t: TournamentItem; index: number; className?: string; entriesMin?: number }) {
  const state = tournamentState(t)
  const entries = entriesCopy(t, entriesMin)
  return (
    <Link href={`/compete/${t.id}`} className={cn('ink-focus group flex flex-col border border-line bg-graphite', className)}>
      <SceneTile src={scene(index)} cut="none" className="h-[150px] lg:h-[180px]" sizes="(min-width: 1024px) 30vw, 85vw">
        <TileChip tone={state.tone} className="absolute left-3 top-3">{state.label}</TileChip>
        <TileChip tone="dark" className="absolute right-3 top-3">Free entry</TileChip>
      </SceneTile>
      <div className="flex flex-1 flex-col gap-1.5 px-4 py-3.5">
        <div className="ink-display text-2xl">{t.title}</div>
        <div className="tabular text-[13px] text-muted">{t.game} · {formatLabel(t.format)}{t.prizeDescription ? <> · <b className="text-chalk">{t.prizeDescription}</b></> : null}</div>
        <div className="tabular mt-auto flex justify-between gap-2 pt-2 text-xs text-muted">
          <span>Starts {formatDate(t.startsAt, true)}</span>
          <span>{entries.short}</span>
        </div>
      </div>
    </Link>
  )
}

/** Stream thumbnail with the cut corner. Sample streams show PREVIEW, never a live count. */
export function StreamTile({ s, index, className, size = 'md' }: { s: StreamData; index: number; className?: string; size?: 'sm' | 'md' | 'lg' }) {
  const heights = { sm: 'h-[110px] lg:h-[150px]', md: 'h-[146px] lg:h-[200px]', lg: 'h-[220px] lg:h-[360px]' }
  return (
    <Link href={`/streams/${s.id}`} className={cn('ink-focus group flex min-w-0 flex-col gap-2', className)}>
      <SceneTile src={s.posterSrc ?? scene(index)} className={heights[size]} sizes="(min-width: 1024px) 25vw, 50vw">
        <TileChip className="absolute left-2.5 top-2.5">Preview</TileChip>
      </SceneTile>
      <div className="min-w-0">
        <div className={cn('truncate font-bold', size === 'sm' ? 'text-sm' : 'text-base')}>{handleOf(s.streamer)}</div>
        <div className="truncate text-xs text-muted lg:text-[13px]">{s.game} · {s.title.split('—')[0].trim()}</div>
      </div>
    </Link>
  )
}

/** Creator card with avatar (DiscoverDesktop "Creators to follow"). */
export function CreatorTile({ name, followers, href, className }: { name: string; followers: string; href: string; className?: string }) {
  return (
    <Link href={href} className={cn('ink-focus flex flex-col gap-2 border border-line bg-graphite p-5 lg:p-6', className)}>
      <Image src={avatar(indexFor(name))} alt="" width={64} height={64} className="h-16 w-16 rounded-full bg-line object-cover" />
      <div className="truncate font-bold">{handleOf(name)}</div>
      <div className="tabular text-xs text-muted">{followers} followers</div>
    </Link>
  )
}

/** Square game tile with photo and display name (Browse by game). */
export function GameTile({ name, index, href }: { name: string; index: number; href: string }) {
  return (
    <Link href={href} className="ink-focus group relative flex h-[120px] items-end overflow-hidden border border-line bg-graphite p-3.5 lg:h-40">
      <Image src={scene(index)} alt="" fill sizes="(min-width: 1024px) 16vw, 33vw" className="object-cover opacity-70 transition-opacity group-hover:opacity-90" />
      <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-ink/90 to-transparent" />
      <span className="ink-display relative text-[22px]">{name}</span>
    </Link>
  )
}
