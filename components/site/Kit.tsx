import Image from 'next/image'
import Link from 'next/link'
import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'
import { compactCredits, gifts } from '@/lib/media'

// Building blocks shared by the rebuilt pages (patterns repeated across the boards).

/** Page gutter: 20px mobile, 80px at 1440 (tokens.json space.page-x). */
export function Gutter({ children, className, as: Tag = 'div', id }: { children: ReactNode; className?: string; as?: 'div' | 'section'; id?: string }) {
  return <Tag id={id} className={cn('mx-auto w-full max-w-[1440px] px-5 md:px-10 desk:px-20', className)}>{children}</Tag>
}

/** Display heading with an optional yellow link on the right (e.g. "Live now · ALL STREAMS"). */
export function SectionHead({ title, href, linkLabel, as: Tag = 'h2', className, size = 'md' }: {
  title: ReactNode; href?: string; linkLabel?: string; as?: 'h1' | 'h2' | 'h3'; className?: string; size?: 'sm' | 'md' | 'lg'
}) {
  const sizes = { sm: 'text-[28px] md:text-[32px]', md: 'text-[40px] md:text-[56px]', lg: 'text-[60px] md:text-[96px] desk:text-[120px]' }
  return (
    <div className={cn('flex items-baseline justify-between gap-4', className)}>
      <Tag className={cn('ink-display', sizes[size])}>{title}</Tag>
      {href && linkLabel && (
        <Link href={href} className="ink-focus flex min-h-touch shrink-0 items-center text-[13px] font-bold uppercase tracking-[0.06em] text-yellow md:text-sm">{linkLabel}</Link>
      )}
    </div>
  )
}

export function Eyebrow({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn('text-xs font-semibold uppercase tracking-[0.14em] text-muted md:text-[13px]', className)}>{children}</div>
}

/** A board photo tile with the cut corner and optional overlay chips. */
export function SceneTile({ src, alt = '', cut = 'sm', className, sizes = '(min-width: 1024px) 33vw, 80vw', priority, children }: {
  src: string; alt?: string; cut?: 'sm' | 'md' | 'lg' | 'none'; className?: string; sizes?: string; priority?: boolean; children?: ReactNode
}) {
  return (
    <div className={cn('relative overflow-hidden bg-line', cut !== 'none' && `ink-cut-${cut}`, className)}>
      <Image src={src} alt={alt} fill sizes={sizes} priority={priority} className="object-cover transition-[filter] duration-300 group-hover:brightness-110" />
      {children}
    </div>
  )
}

/** Status chip as on the boards: PREVIEW stands in for LIVE on sample streams (SRS STR-15). */
export function TileChip({ tone = 'preview', children, className }: { tone?: 'preview' | 'live' | 'dark' | 'brand' | 'money'; children: ReactNode; className?: string }) {
  const tones = {
    preview: 'bg-chalk text-ink',
    live: 'bg-live text-white',
    dark: 'bg-ink text-chalk',
    brand: 'bg-ink text-yellow',
    money: 'bg-money text-money-ink',
  }
  return <span className={cn('inline-flex items-center rounded-ink px-2 py-1 text-[11px] font-bold uppercase leading-none tracking-[0.08em] tabular', tones[tone], className)}>{children}</span>
}

/** Thin progress bar (slots filled, goal reached). */
export function Meter({ value, track = 'bg-cream-line', fill = 'bg-live', label }: { value: number; track?: string; fill?: string; label: string }) {
  const pct = Math.max(0, Math.min(100, value))
  return (
    <div role="meter" aria-label={label} aria-valuenow={Math.round(pct)} aria-valuemin={0} aria-valuemax={100} className={cn('h-1.5 overflow-hidden rounded-[3px]', track)}>
      <div className={cn('h-full rounded-[3px]', fill)} style={{ width: `${pct}%` }} />
    </div>
  )
}

/** The eight gifts with their board glyph colours. */
export function GiftGrid({ compact = false, className }: { compact?: boolean; className?: string }) {
  return (
    <ul className={cn('grid grid-cols-4 gap-2 md:gap-3', className)}>
      {gifts.map(gift => (
        <li key={gift.name} className="flex flex-col items-center gap-1.5 border-t-[3px] bg-ink px-1 pb-2.5 pt-3 text-center text-chalk md:gap-2 md:px-2 md:py-4" style={{ borderTopColor: gift.accent }}>
          <GiftGlyph name={gift.name} accent={gift.accent} size={compact ? 32 : 44} />
          {!compact && <span className="text-[13px] font-semibold">{gift.name}</span>}
          {compact && <span className="sr-only">{gift.name}</span>}
          <span className="tabular text-[11px] text-muted md:text-xs">{compact ? compactCredits(gift.credits) : `${gift.credits.toLocaleString('en-NG')} VC`}</span>
        </li>
      ))}
    </ul>
  )
}

/** First-pass gift glyphs from Main.html (inline stroke-free shapes, no emoji). */
export function GiftGlyph({ name, accent, size = 44 }: { name: string; accent: string; size?: number }) {
  const shapes: Record<string, ReactNode> = {
    'Drum Drop': <><path d="M12 24h40v16q0 10-20 10T12 40z" fill={accent} /><path d="M12 24q20 8 40 0v6q-20 8-40 0z" fill="#0C0C0D" opacity=".55" /></>,
    'Jollof Flame': <><path d="M32 6q16 16 16 32a16 16 0 0 1-32 0q0-10 8-18 2 8 8 10-2-12 0-24z" fill={accent} /><path d="M32 34q8 8 0 18-8-8 0-18z" fill="#0C0C0D" opacity=".55" /></>,
    'Naija Lion': <><path d="M32 8l8 8 10-2-2 12 6 8-8 6-2 12H22l-2-12-8-6 6-8-2-12 10 2z" fill={accent} /><path d="M24 32h4v4h-4zM36 32h4v4h-4zM28 44h8v4h-8z" fill="#0C0C0D" opacity=".55" /></>,
    'Afro Crown': <><path d="M8 22l12 10 12-18 12 18 12-10-4 28H12z" fill={accent} /><path d="M14 44h36v4H14z" fill="#0C0C0D" opacity=".55" /></>,
    'Lagos Storm': <><path d="M36 4L14 36h14l-4 24 26-34H36z" fill={accent} /><path d="M36 14l-10 18h8z" fill="#0C0C0D" opacity=".55" /></>,
    'Diamond Fang': <><path d="M16 10h32l10 14-26 32L6 24z" fill={accent} /><path d="M6 24h52L32 56z" fill="#0C0C0D" opacity=".55" /></>,
    'Pan-Africa': <><path d="M32 4a28 28 0 1 0 0 56 28 28 0 0 0 0-56z" fill={accent} /><path d="M20 18q10 2 12 12-8 4-6 14-10-6-6-26z" fill="#0C0C0D" opacity=".55" /></>,
    'Kult Queen': <><path d="M10 54q2-22 22-24 20 2 22 24zM32 6l6 14-6 8-6-8z" fill={accent} /><path d="M22 40q10 6 20 0v6q-10 6-20 0z" fill="#0C0C0D" opacity=".55" /></>,
  }
  return <svg aria-hidden width={size} height={size} viewBox="0 0 64 64">{shapes[name]}</svg>
}

/** Rank emblem (Main.html rank set): shield with tier dots. */
export function RankEmblem({ tier, size = 40 }: { tier: string; size?: number }) {
  const order = ['Gravel', 'CopperShield', 'IronFang', 'Savanna', 'Lion', 'Obsidian', 'DiamondFang', 'ArenaKing']
  const level = Math.max(0, order.indexOf(tier))
  const fills = ['#6E6E6A', '#B87333', '#8A8F98', '#C9A227', '#E8892B', '#1A1A1D', '#7FD6E8', '#FFD800']
  const ink = tier === 'Obsidian' ? '#FFD800' : tier === 'DiamondFang' ? '#12303A' : '#0C0C0D'
  const dots = level + 1
  return (
    <svg aria-hidden width={size} height={size * 84 / 72} viewBox="0 0 72 84">
      <path d="M36 4l30 10v26c0 20-14 34-30 40C20 74 6 60 6 40V14z" fill={fills[level]} stroke={tier === 'Obsidian' ? '#3A3A3F' : 'none'} strokeWidth="2" />
      <path d="M22 22 L36 52 L50 22 L42 22 L36 36 L30 22 Z" fill={ink} />
      {Array.from({ length: dots }, (_, i) => <circle key={i} cx={36 + (i - (dots - 1) / 2) * 7} cy="66" r="2.6" fill={ink} />)}
    </svg>
  )
}

/** Big number + caption, used in page headers ("24 Open now"). */
export function Stat({ value, label, className }: { value: ReactNode; label: string; className?: string }) {
  return (
    <div className={className}>
      <div className="ink-display tabular text-[30px] leading-none md:text-[44px]">{value}</div>
      <div className="mt-1 text-xs text-muted md:text-[13px]">{label}</div>
    </div>
  )
}
