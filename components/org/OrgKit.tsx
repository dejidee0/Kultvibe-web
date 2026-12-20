'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import type { ReactNode } from 'react'
import { AccountGate } from '@/components/dashboard/DashKit'
import { Chip, type ChipTone } from '@/components/ui/Chip'
import { EmptyState, ErrorState, Skeleton } from '@/components/ui/States'
import { ApiError } from '@/lib/api/client'
import { useOrgHome } from '@/lib/api/queries'
import { cn } from '@/lib/cn'

// Organiser console frame (G-series boards): org name, approval status and the section nav.

export const stageLabels: Record<string, string> = {
  Draft: 'Draft', Published: 'Registration open', RegistrationClosed: 'Registration closed', CheckIn: 'Check-in',
  Live: 'Live', Completed: 'Completed', Cancelled: 'Cancelled',
}

export function StageChip({ stage, className }: { stage: string | null | undefined; className?: string }) {
  const s = stage ?? 'Draft'
  const tone: ChipTone = s === 'Live' ? 'live' : s === 'Published' || s === 'CheckIn' ? 'brand' : 'neutral'
  return <Chip tone={tone} pulse={s === 'Live'} className={className}>{stageLabels[s] ?? s}</Chip>
}

export const errorText = (e: unknown) => e instanceof Error ? e.message : 'Something went wrong. Please try again.'
export const isMissing = (e: unknown) => e instanceof ApiError && (e.status === 404 || e.status === 403 || e.status === 400)

const sections = [
  { href: '', label: 'Home' },
  { href: '/tournaments', label: 'Tournaments' },
  { href: '/tournaments/new', label: 'Create tournament' },
  { href: '/roster', label: 'Roster' },
  { href: '/disputes', label: 'Disputes' },
  { href: '/analytics', label: 'Analytics' },
  { href: '/settings', label: 'Settings' },
]

function OrgFrameInner({ slug, children }: { slug: string; children: ReactNode }) {
  const pathname = usePathname() ?? ''
  const { data, isLoading, isError, error, refetch } = useOrgHome(slug)
  if (isLoading) return <div className="mx-auto flex max-w-[1100px] flex-col gap-4"><Skeleton className="h-12 w-1/2" label="Loading organisation" /><Skeleton className="h-40" /></div>
  if (isError || !data) {
    return (
      <div className="mx-auto max-w-[640px]">
        {isMissing(error)
          ? <EmptyState title="Organisation not found" body="It may not exist, or you are not on its roster." action={{ label: 'Your organisations', href: '/org' }} />
          : <ErrorState body="We could not load this organisation." action={{ label: 'Try again', onClick: () => void refetch() }} />}
      </div>
    )
  }
  const org = data.organisation
  const base = `/org/${slug}`
  const active = (href: string) => {
    const full = base + href
    if (href === '') return pathname === base
    if (href === '/tournaments') return pathname.startsWith(full) && !pathname.startsWith(`${full}/new`)
    return pathname.startsWith(full)
  }
  return (
    <div className="mx-auto max-w-[1100px]">
      <header className="mb-4 flex min-w-0 items-center gap-3">
        <div aria-hidden className="flex h-12 w-12 flex-none items-center justify-center overflow-hidden rounded-ink border border-line bg-graphite text-lg font-bold">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {org.logoUrl ? <img src={org.logoUrl} alt="" className="h-full w-full object-cover" /> : (org.name ?? '?').slice(0, 1).toUpperCase()}
        </div>
        <div className="min-w-0">
          <div className="text-xs font-bold uppercase tracking-[0.14em] text-muted">Organiser</div>
          <div className="truncate text-lg font-bold">{org.name}</div>
        </div>
        <Chip tone={org.status === 'Approved' ? 'brand' : org.status === 'Rejected' ? 'error' : 'neutral'} className="ml-auto flex-none">
          {org.status === 'Approved' ? (org.isPlatform ? 'Platform' : 'Approved') : org.status ?? 'Pending'}
        </Chip>
      </header>
      {org.status === 'Pending' && (
        <p className="mb-4 border border-line bg-graphite px-4 py-3 text-sm text-chalk-muted">
          Awaiting approval. You can draft tournaments now; publishing opens once KultVibe approves the organisation.
        </p>
      )}
      {org.status === 'Rejected' && (
        <p role="alert" className="mb-4 border border-error px-4 py-3 text-sm text-chalk">
          Not approved{org.reviewNote ? `: ${org.reviewNote}` : '.'} Update the details in Settings and contact support to ask again.
        </p>
      )}
      <nav aria-label="Organisation sections" className="no-scrollbar -mx-5 mb-5 flex gap-1 overflow-x-auto border-b border-line px-5 md:mx-0 md:px-0">
        {sections.map(s => (
          <Link key={s.label} href={base + s.href} aria-current={active(s.href) ? 'page' : undefined}
            className={cn('ink-focus flex min-h-11 flex-none items-center border-b-2 px-3 text-sm font-bold uppercase tracking-[0.04em]',
              active(s.href) ? 'border-yellow text-chalk' : 'border-transparent text-muted hover:text-chalk')}>
            {s.label}
          </Link>
        ))}
      </nav>
      {children}
    </div>
  )
}

export default function OrgFrame({ slug, children }: { slug: string; children: ReactNode }) {
  return <AccountGate title="Organiser"><OrgFrameInner slug={slug}>{children}</OrgFrameInner></AccountGate>
}

/** A label/value figure for stat rows. */
export function Figure({ label, value, note, tone }: { label: string; value: ReactNode; note?: ReactNode; tone?: 'live' | 'error' }) {
  return (
    <div className="min-w-0 border border-line bg-graphite p-4">
      <div className="text-xs font-bold uppercase tracking-[0.14em] text-muted">{label}</div>
      <div className={cn('ink-display tabular mt-1 text-[32px] leading-none', tone === 'live' && 'text-live', tone === 'error' && 'text-error')}>{value}</div>
      {note && <div className="tabular mt-1 text-xs text-chalk-muted">{note}</div>}
    </div>
  )
}
