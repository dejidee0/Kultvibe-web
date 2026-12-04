'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useState, type ReactNode } from 'react'
import { FoundingBadge } from '@/components/site/Player'
import { useSearch, useUnreadCount } from '@/lib/api/queries'
import { brand } from '@/lib/brand'
import { cn } from '@/lib/cn'
import { useAuthStore } from '@/store/useAuthStore'

const iconBtn = 'ink-focus flex min-h-touch min-w-touch shrink-0 items-center justify-center rounded-ink border border-line text-muted hover:text-chalk'

export function SearchIcon() {
  return <svg aria-hidden width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="10.5" cy="10.5" r="6.5" /><path d="m16 16 4.5 4.5" /></svg>
}

/** Search box (top bar and mobile header): players and tournaments from /api/search. */
export function SearchField({ id, className, autoFocus }: { id: string; className?: string; autoFocus?: boolean }) {
  const router = useRouter()
  const [text, setText] = useState('')
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  useEffect(() => { const t = setTimeout(() => setQuery(text.trim()), 250); return () => clearTimeout(t) }, [text])
  const { data, isFetching, isError } = useSearch(query)
  const results = [
    ...(data?.players ?? []).map(p => ({ key: 'p' + p.handle, href: `/players/${encodeURIComponent(p.handle ?? '')}`, title: p.handle ?? '', sub: [p.city, p.mainGame].filter(Boolean).join(' · ') || 'Player', founding: p.isFoundingMember ? p.foundingNumber ?? 0 : null })),
    ...(data?.creators ?? []).map(p => ({ key: 'c' + p.handle, href: `/players/${encodeURIComponent(p.handle ?? '')}`, title: p.handle ?? '', sub: 'Creator', founding: p.isFoundingMember ? p.foundingNumber ?? 0 : null })),
    ...(data?.tournaments ?? []).map(t => ({ key: 't' + t.id, href: `/compete/${t.id}`, title: t.title ?? '', sub: `Tournament · ${t.game}`, founding: null })),
  ]
  const show = open && query.length >= 2
  const listId = `${id}-results`
  return (
    <form role="search" onSubmit={e => { e.preventDefault(); if (results[0]) { setOpen(false); router.push(results[0].href) } }} className={cn('relative', className)}
      onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setOpen(false) }}>
      <label htmlFor={id} className="sr-only">Search players and tournaments</label>
      <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-faint"><SearchIcon /></span>
      <input
        id={id}
        type="search"
        autoFocus={autoFocus}
        value={text}
        onChange={e => { setText(e.target.value); setOpen(true) }}
        onFocus={() => setOpen(true)}
        onKeyDown={e => { if (e.key === 'Escape') setOpen(false) }}
        role="combobox"
        aria-autocomplete="list"
        aria-controls={listId}
        aria-expanded={show}
        autoComplete="off"
        placeholder="Search players and tournaments"
        className="min-h-touch w-full rounded-ink border border-line bg-graphite pl-10 pr-3 font-inter text-base text-chalk placeholder:text-faint focus:border-yellow focus:outline-none md:text-sm"
      />
      {show && (
        <div id={listId} className="absolute inset-x-0 top-full z-50 mt-1 max-h-[60vh] overflow-y-auto border border-line bg-graphite font-inter shadow-xl">
          {results.length > 0 ? (
            <ul>
              {results.map(r => (
                <li key={r.key}>
                  <Link href={r.href} onClick={() => setOpen(false)} className="ink-focus flex min-h-12 flex-col justify-center px-3 py-2 hover:bg-white/[0.05]">
                    <span className="flex items-center gap-1.5 text-sm font-bold">{r.title}{r.founding !== null && <FoundingBadge number={r.founding || null} compact />}</span>
                    <span className="text-xs text-muted">{r.sub}</span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p role="status" className="px-3 py-3 text-sm text-muted">{isError ? 'Search is unavailable right now.' : isFetching ? 'Searching…' : `No players or tournaments match “${query}”.`}</p>
          )}
        </div>
      )}
    </form>
  )
}

/** Bell with the unread count; links to the notifications page. */
export function NotificationsButton({ hideOnMobile = false }: { hideOnMobile?: boolean }) {
  const { data } = useUnreadCount()
  const unread = data?.unread ?? 0
  return (
    <Link href="/dashboard/notifications" aria-label={unread ? `Notifications, ${unread} unread` : 'Notifications'} className={cn(iconBtn, 'relative', hideOnMobile && 'hidden sm:flex')}>
      <svg aria-hidden width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M6 8a6 6 0 1112 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a1.94 1.94 0 003.4 0" /></svg>
      {unread > 0 && <span aria-hidden className="tabular absolute -right-1 -top-1 min-w-[18px] rounded-full bg-yellow px-1 text-center text-[10px] font-bold leading-[18px] text-ink">{unread > 99 ? '99+' : unread}</span>}
    </Link>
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
