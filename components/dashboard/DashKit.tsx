'use client'

import Link from 'next/link'
import type { ReactNode } from 'react'
import { useMe, useSession } from '@/lib/auth/session'
import { sampleAccount } from '@/lib/dashboardSample'
import { cn } from '@/lib/cn'

// Shared pieces for the dashboard pages (C-series boards).

/** The signed-in handle when there is one, otherwise the sample account name. */
export function useDisplayHandle() {
  const { user, status } = useSession()
  const { data: me } = useMe()
  if (status === 'signed-in') return me?.handle ?? user?.handle ?? (me?.email ?? user?.email ?? '').split('@')[0]
  return sampleAccount.handle
}

export function DashTitle({ children, back, aside }: { children: ReactNode; back?: string; aside?: ReactNode }) {
  return (
    <div className="mb-5 flex items-center justify-between gap-3 lg:mb-8">
      <div className="flex items-center gap-3">
        {back && (
          <Link href={back} aria-label="Back" className="ink-focus flex h-11 w-11 items-center justify-center rounded-ink border border-line lg:hidden">
            <svg aria-hidden width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M15 6l-6 6 6 6" /></svg>
          </Link>
        )}
        <h1 className="ink-display text-[40px] lg:text-[56px]">{children}</h1>
      </div>
      {aside}
    </div>
  )
}

export function Panel({ title, children, className, action }: { title?: string; children: ReactNode; className?: string; action?: ReactNode }) {
  return (
    <section className={cn('border border-line bg-graphite p-4 lg:p-5', className)}>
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

export function PreviewLine({ children = 'Preview: sample account data. Real balances and matches appear once accounts open.' }: { children?: ReactNode }) {
  return <p className="mt-6 text-xs text-faint">{children}</p>
}
