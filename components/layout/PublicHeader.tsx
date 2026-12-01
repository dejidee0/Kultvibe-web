'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import { cn } from '@/lib/cn'
import BrandMark from './shell/BrandMark'
import { JoinButton, NotificationsButton, SearchField, SearchToggle } from './shell/HeaderActions'
import { topNavItems } from './sidebarData'

// Reference: HomeDesktop / HomeMobile top bar. Nav items and routes are the
// existing topNavItems, unchanged; only the visual style follows the boards.

export function isNavActive(pathname: string, href: string) {
  return pathname === href || (href !== '/' && pathname.startsWith(href))
}

export default function PublicHeader() {
  const pathname = usePathname()
  const [searchOpen, setSearchOpen] = useState(false)
  useEffect(() => { setSearchOpen(false) }, [pathname])

  return (
    <header className="ink shrink-0 border-b border-line bg-ink">
      {/* Desktop */}
      <div className="hidden h-[72px] items-center justify-between gap-6 px-6 lg:flex desk:px-10">
        <div className="flex min-w-0 items-center gap-8 xl:gap-12">
          <BrandMark />
          <nav aria-label="Main" className="flex items-center gap-1 xl:gap-3">
            {topNavItems.map(({ label, href }) => {
              const active = isNavActive(pathname, href)
              return (
                <Link
                  key={href}
                  href={href}
                  aria-current={active ? 'page' : undefined}
                  className={cn(
                    'ink-focus flex min-h-touch items-center border-b-[3px] px-2 text-[15px] font-semibold',
                    active ? 'border-yellow text-chalk' : 'border-transparent text-muted hover:text-chalk',
                  )}
                >
                  {label}
                </Link>
              )
            })}
          </nav>
        </div>
        <div className="flex items-center gap-3">
          <SearchField id="header-search" className="w-56 xl:w-72" />
          <NotificationsButton />
          <JoinButton />
        </div>
      </div>

      {/* Mobile */}
      <div className="lg:hidden">
        <div className="flex h-16 items-center gap-2 px-4 xs:px-5">
          <BrandMark size="sm" wordmark="xs-up" />
          <div className="min-w-0 flex-1" />
          <SearchToggle open={searchOpen} onToggle={() => setSearchOpen(v => !v)} controls="mobile-search-panel" />
          <NotificationsButton hideOnMobile />
          <JoinButton compact />
        </div>
        {searchOpen && (
          <div id="mobile-search-panel" className="px-4 pb-3 xs:px-5">
            <SearchField id="mobile-search" autoFocus />
          </div>
        )}
      </div>
    </header>
  )
}
