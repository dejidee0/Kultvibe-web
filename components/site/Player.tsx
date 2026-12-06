import Image from 'next/image'
import Link from 'next/link'
import type { PlayerRef } from '@/lib/api/client'
import { brand } from '@/lib/brand'
import { cn } from '@/lib/cn'

// Real players (Phase 2). The Founding badge and number go wherever a handle appears.

type Ref = Pick<PlayerRef, 'handle' | 'avatarUrl' | 'isFoundingMember' | 'foundingNumber'>

/** Yellow-outlined badge: "Founding #12". Carries words, not colour alone. */
export function FoundingBadge({ number, className, compact = false }: { number?: number | null; className?: string; compact?: boolean }) {
  return (
    <span title={brand.founding.title + (number ? ` #${number}` : '')}
      className={cn('inline-flex flex-none items-center gap-1 rounded-ink border border-yellow px-1.5 py-0.5 text-[10px] font-bold uppercase leading-none tracking-[0.08em] text-yellow tabular', className)}>
      <svg aria-hidden width="10" height="10" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l3 6.5 7 .9-5.1 4.8 1.3 7L12 17.8 5.8 21.2l1.3-7L2 9.4l7-.9z" /></svg>
      {compact ? (number ? `#${number}` : brand.founding.badge) : `${brand.founding.badge}${number ? ` #${number}` : ''}`}
    </span>
  )
}

/** Uploaded avatar, or the first letter of the handle on a dark disc. Never a stock face for a real person. */
export function PlayerAvatar({ player, size = 32, className }: { player: Pick<Ref, 'handle' | 'avatarUrl'>; size?: number; className?: string }) {
  if (player.avatarUrl) {
    return <Image src={player.avatarUrl} alt="" width={size} height={size} unoptimized className={cn('flex-none rounded-full bg-line object-cover', className)} style={{ width: size, height: size }} />
  }
  return (
    <span aria-hidden className={cn('flex flex-none items-center justify-center rounded-full border border-line bg-graphite font-bold uppercase text-chalk-muted', className)}
      style={{ width: size, height: size, fontSize: Math.max(11, size * 0.4) }}>
      {(player.handle ?? '?').slice(0, 1)}
    </span>
  )
}

/** Handle (linked to the public profile) plus the Founding badge when they have one. */
export function PlayerName({ player, link = true, className, badge = 'full' }: { player: Ref; link?: boolean; className?: string; badge?: 'full' | 'compact' | 'none' }) {
  const handle = player.handle ?? 'Player'
  return (
    <span className={cn('flex min-w-0 items-center gap-1.5', className)}>
      {link && player.handle
        ? <Link href={`/players/${encodeURIComponent(player.handle)}`} className="ink-focus truncate font-bold hover:text-yellow">{handle}</Link>
        : <span className="truncate font-bold">{handle}</span>}
      {player.isFoundingMember && badge !== 'none' && <FoundingBadge number={player.foundingNumber} compact={badge === 'compact'} />}
    </span>
  )
}

export function formatDate(iso: string, withTime = false) {
  const d = new Date(iso)
  return d.toLocaleString('en-GB', { day: 'numeric', month: 'short', ...(withTime ? { hour: 'numeric', minute: '2-digit', timeZone: 'Africa/Lagos' } : { timeZone: 'Africa/Lagos' }) })
}

/** "3m", "2h", "4d" for notification lists. */
export function timeAgo(iso: string, now = Date.now()) {
  const s = Math.max(0, Math.round((now - Date.parse(iso)) / 1000))
  if (s < 60) return 'now'
  if (s < 3600) return `${Math.floor(s / 60)}m`
  if (s < 86400) return `${Math.floor(s / 3600)}h`
  return `${Math.floor(s / 86400)}d`
}

/** 1 → "1st", 2 → "2nd", 3 → "3rd". */
export function placeLabel(place: number) {
  return place === 1 ? '1st' : place === 2 ? '2nd' : place === 3 ? '3rd' : `${place}th`
}
