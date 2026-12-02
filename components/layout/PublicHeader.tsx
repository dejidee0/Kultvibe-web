'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { brand } from '@/lib/brand'
import { cn } from '@/lib/cn'
import BrandMark from './shell/BrandMark'
import { JoinButton } from './shell/HeaderActions'
import { topNavItems } from './sidebarData'

// Reference: HomeDesktop / HomeMobile top bar: brand, nav, Log in, Join the waitlist.
// Nav items and routes are the existing topNavItems, unchanged.

export function isNavActive(pathname: string, href: string) {
  return pathname === href || (href !== '/' && pathname.startsWith(href))
}

export default function PublicHeader() {
  const pathname = usePathname()

  return (
    <header className="sticky top-0 z-40 shrink-0 border-b border-line bg-ink/95 backdrop-blur">
      {/* Desktop */}
      <div className="mx-auto hidden h-[84px] max-w-[1440px] items-center justify-between gap-6 px-6 lg:flex desk:px-20">
        <div className="flex min-w-0 items-center gap-8 xl:gap-12">
          <BrandMark />
          <nav aria-label="Main" className="flex items-center gap-1 xl:gap-4">
            {topNavItems.map(({ label, href }) => {
              const active = isNavActive(pathname, href)
              return (
                <Link key={href} href={href} aria-current={active ? 'page' : undefined}
                  className={cn('ink-focus flex min-h-touch items-center border-b-[3px] px-2 text-[15px] font-semibold',
                    active ? 'border-yellow text-chalk' : 'border-transparent text-chalk-muted hover:text-chalk')}>
                  {label}
                </Link>
              )
            })}
          </nav>
        </div>
        <div className="flex items-center gap-4">
          <Link href="/login" className="ink-focus flex min-h-touch items-center px-2 text-[15px] font-semibold hover:text-yellow">{brand.cta.logIn}</Link>
          <JoinButton>{brand.cta.joinWaitlist}</JoinButton>
        </div>
      </div>

      {/* Mobile */}
      <div className="flex h-[68px] items-center gap-2 px-4 xs:px-5 lg:hidden">
        <BrandMark size="sm" wordmark="xs-up" />
        <div className="min-w-0 flex-1" />
        <Link href="/login" className="ink-focus flex min-h-touch items-center px-2 text-sm font-semibold">{brand.cta.logIn}</Link>
        <JoinButton compact>Join</JoinButton>
      </div>
    </header>
  )
}
