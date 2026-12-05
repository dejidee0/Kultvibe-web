'use client'

import Link from 'next/link'
import type { ReactNode } from 'react'
import { EmptyState, Skeleton } from '@/components/ui/States'
import { WaitlistButton } from '@/components/site/GetInEarly'
import { useMe, useSession } from '@/lib/auth/session'
import { cn } from '@/lib/cn'

// Shared pieces for the dashboard pages (C-series boards).

/** The signed-in handle (or the email name before onboarding). */
export function useDisplayHandle() {
  const { user } = useSession()
  const { data: me } = useMe()
  return me?.handle ?? user?.handle ?? (me?.email ?? user?.email ?? '').split('@')[0]
}

/**
 * Real account pages render only with a session. With accounts closed they explain that
 * accounts open soon (no sample data); while the session loads they show skeletons.
 */
export function AccountGate({ children, title }: { children: ReactNode; title?: string }) {
  const { status } = useSession()
  if (status === 'signed-in') return <>{children}</>
  if (status === 'disabled') {
    return (
      <div className="mx-auto flex max-w-[640px] flex-col gap-4 py-6">
        {title && <h1 className="ink-display text-[40px] lg:text-[56px]">{title}</h1>}
        <EmptyState title="Accounts open soon" body="Your ranks, tournaments and notifications live here once accounts open. Join the waitlist for first access." />
        <div className="flex justify-center"><WaitlistButton size="md">Join the waitlist</WaitlistButton></div>
      </div>
    )
  }
  return <div className="mx-auto flex max-w-[760px] flex-col gap-4"><Skeleton className="h-12 w-1/2" label="Loading your account" /><Skeleton className="h-40" /><Skeleton className="h-40" /></div>
}

export function DashTitle({ children, back, aside }: { children: ReactNode; back?: string; aside?: ReactNode }) {
  return (
    <div className="mb-5 flex items-center justify-between gap-3 lg:mb-8">
      <div className="flex min-w-0 items-center gap-3">
        {back && (
          <Link href={back} aria-label="Back" className="ink-focus flex h-11 w-11 flex-none items-center justify-center rounded-ink border border-line lg:hidden">
            <svg aria-hidden width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M15 6l-6 6 6 6" /></svg>
          </Link>
        )}
        <h1 className="ink-display min-w-0 break-words text-[36px] xs:text-[40px] lg:text-[56px]">{children}</h1>
      </div>
      {aside}
    </div>
  )
}

export function Panel({ title, children, className, action }: { title?: string; children: ReactNode; className?: string; action?: ReactNode }) {
  return (
    <section className={cn('min-w-0 border border-line bg-graphite p-4 lg:p-5', className)}>
      {(title || action) && (
        <div className="mb-3 flex items-center justify-between gap-3">
          {title && <h2 className="text-xs font-bold uppercase tracking-[0.14em] text-muted">{title}</h2>}
          {action}
        </div>
      )}
      {children}
    </section>
  )
}

export function PreviewLine({ children = 'Preview: sample data. Real balances arrive with the wallet.' }: { children?: ReactNode }) {
  return <p className="mt-6 text-xs text-faint">{children}</p>
}
