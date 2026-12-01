'use client'

import type { ReactNode } from 'react'
import { brand } from '@/lib/brand'
import { cn } from '@/lib/cn'
import { useAuthStore } from '@/store/useAuthStore'

const iconBtn = 'ink-focus flex min-h-touch min-w-touch shrink-0 items-center justify-center rounded-ink border border-line text-muted hover:text-chalk'

export function SearchIcon() {
  return <svg aria-hidden width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="10.5" cy="10.5" r="6.5" /><path d="m16 16 4.5 4.5" /></svg>
}

/** Search box slot. Phase 2 wires it to the search endpoint; for now it is a plain field. */
export function SearchField({ id, className, autoFocus }: { id: string; className?: string; autoFocus?: boolean }) {
  return (
    <form role="search" onSubmit={e => e.preventDefault()} className={cn('relative', className)}>
      <label htmlFor={id} className="sr-only">{brand.searchPlaceholder.replace(/\.+$/, '')}</label>
      <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-faint"><SearchIcon /></span>
      <input
        id={id}
        type="search"
        autoFocus={autoFocus}
        placeholder={brand.searchPlaceholder}
        className="min-h-touch w-full rounded-ink border border-line bg-graphite pl-10 pr-3 font-inter text-base text-chalk placeholder:text-faint focus:border-yellow focus:outline-none md:text-sm"
      />
    </form>
  )
}

/** `hideOnMobile` drops it below 640px so the mobile header fits at 390 (HomeMobile has no bell). */
export function NotificationsButton({ hideOnMobile = false }: { hideOnMobile?: boolean }) {
  return (
    <button type="button" aria-label="Notifications" className={cn(iconBtn, hideOnMobile && 'hidden sm:flex')}>
      <svg aria-hidden width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M6 8a6 6 0 1112 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a1.94 1.94 0 003.4 0" /></svg>
    </button>
  )
}

export function SearchToggle({ open, onToggle, controls }: { open: boolean; onToggle: () => void; controls: string }) {
  return (
    <button type="button" aria-label="Search" aria-expanded={open} aria-controls={controls} onClick={onToggle} className={iconBtn}>
      <SearchIcon />
    </button>
  )
}

/** Opens the waitlist modal, exactly as the previous header button did. */
export function JoinButton({ compact = false, children }: { compact?: boolean; children?: ReactNode }) {
  const openModal = useAuthStore(state => state.openModal)
  return (
    <button
      type="button"
      onClick={() => openModal('register')}
      className={cn(
        'ink-focus ink-arena-cut min-h-touch shrink-0 bg-yellow font-inter font-bold uppercase tracking-[0.04em] text-ink transition-[filter] duration-300 hover:brightness-110',
        compact ? 'pl-3 pr-5 text-xs' : 'pl-6 pr-8 text-sm',
      )}
    >
      {children ?? `Join ${brand.name}`}
    </button>
  )
}
