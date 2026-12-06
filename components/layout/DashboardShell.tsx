'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import DashboardSidebar from './DashboardSidebar'
import MobileTabBar from './MobileTabBar'
import LegalLinks from './LegalLinks'
import BrandMark from './shell/BrandMark'
import { JoinButton, NotificationsButton, SearchField, SearchToggle } from './shell/HeaderActions'
import { Toaster } from '@/components/ui/Toast'
import { useMe, useSession } from '@/lib/auth/session'
import RealtimeBridge from '@/lib/api/realtime'
import { FoundingBadge } from '@/components/site/Player'

// Reference: DashDesktop / DashMobile. Desktop: sidebar + top bar with a search
// slot. Mobile: compact header + the existing bottom tab bar
// (Home · Compete · Streams · Wallet · More).

type Props = {
  children: ReactNode
  /** Replaces the default search field once search is real (Phase 2). */
  search?: ReactNode
  /** Rendered above the page content, e.g. the Preview notice. */
  notice?: ReactNode
}

export default function DashboardShell({ children, search, notice }: Props) {
  const pathname = usePathname()
  const router = useRouter()
  const { status, user } = useSession()
  const { data: me } = useMe()
  const [searchOpen, setSearchOpen] = useState(false)
  useEffect(() => { setSearchOpen(false) }, [pathname])

  // Route protection, part two: the marker cookie can outlive the real session, so once the
  // API says the session is gone, send the user to log in. With accounts closed the
  // dashboard stays a public preview.
  useEffect(() => {
    if (status === 'signed-out') router.replace(`/login?returnTo=${encodeURIComponent(pathname)}`)
  }, [status, pathname, router])

  const account = status === 'signed-in'
    ? <Link href="/dashboard/settings" className="ink-focus flex min-h-touch min-w-0 max-w-[45vw] items-center gap-2 rounded-ink border border-line px-3 text-sm font-bold lg:max-w-none">
        <span className="truncate">{me?.handle ?? user?.handle ?? me?.email ?? user?.email}</span>
        {me?.isFoundingMember && <FoundingBadge number={me.foundingNumber} compact className="hidden xs:inline-flex" />}
      </Link>
    : null

  return (
    <div className="flex h-dvh w-full overflow-hidden bg-ink text-chalk">
      <div className="hidden lg:flex"><DashboardSidebar /></div>
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <header className="shrink-0 border-b border-line bg-ink">
          <div className="hidden h-[72px] items-center gap-3 px-6 lg:flex">
            <div className="max-w-md flex-1">{search ?? <SearchField id="dashboard-search" />}</div>
            <div className="flex-1" />
            <NotificationsButton />
            {account ?? <JoinButton />}
          </div>
          <div className="lg:hidden">
            <div className="flex h-16 items-center gap-2 px-4 xs:px-5">
              <BrandMark size="sm" wordmark="xs-up" href="/dashboard" />
              <div className="min-w-0 flex-1" />
              <SearchToggle open={searchOpen} onToggle={() => setSearchOpen(v => !v)} controls="dashboard-mobile-search" />
              <NotificationsButton hideOnMobile />
              {account ?? <JoinButton compact>Join</JoinButton>}
            </div>
            {searchOpen && (
              <div id="dashboard-mobile-search" className="px-4 pb-3 xs:px-5">
                {search ?? <SearchField id="dashboard-mobile-search-input" autoFocus />}
              </div>
            )}
          </div>
        </header>
        <main className="min-h-0 min-w-0 flex-1 overflow-y-auto bg-ink p-4 pb-[calc(65px+env(safe-area-inset-bottom)+1rem)] lg:p-6">
          {notice}
          {children}
          <LegalLinks className="mt-10 border-t border-line pt-4" />
        </main>
        <MobileTabBar dashboard />
        <Toaster />
        <RealtimeBridge />
      </div>
    </div>
  )
}
