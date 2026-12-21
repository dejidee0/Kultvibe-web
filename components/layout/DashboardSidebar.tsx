'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/cn'
import { useMe } from '@/lib/auth/session'
import BrandMark from './shell/BrandMark'

// Reference: DashDesktop. The board's list minus items without a route:
// Achievements (no page yet) and Matches (only /dashboard/matches/[id] exists).
export const dashboardNav = [
  { label: 'Home', href: '/dashboard', icon: 'M3 11l9-7 9 7v9a1 1 0 01-1 1h-5v-6h-6v6H4a1 1 0 01-1-1z' },
  { label: 'Tournaments', href: '/dashboard/tournaments', icon: 'M8 4h8v5a4 4 0 01-8 0zM8 6H4v2a4 4 0 004 4M16 6h4v2a4 4 0 01-4 4M12 13v4M8 21h8M10 17h4' },
  { label: 'Rank', href: '/dashboard/rank', icon: 'M12 3l7 4v6c0 4-3 7-7 8-4-1-7-4-7-8V7zM9 10l3 5 3-5' },
  { label: 'Teams', href: '/dashboard/teams', icon: 'M9 11a4 4 0 100-8 4 4 0 000 8zM2 21v-1a6 6 0 0112 0v1M16 3.5a4 4 0 010 7.5M22 21v-1a6 6 0 00-4-5.6' },
  { label: 'Referrals', href: '/dashboard/referrals', icon: 'M4 12v8h16v-8M2 7h20v5H2zM12 22V7M12 7S10 2 7 3s0 4 5 4M12 7s2-5 5-4 0 4-5 4' },
  { label: 'Wallet', href: '/dashboard/wallet', icon: 'M3 7h16a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2zM3 7l12-3v3M16 13.5h2' },
  { label: 'Go live', href: '/dashboard/stream', icon: 'M15 10l5-3v10l-5-3zM3 6h12v12H3z' },
  { label: 'Settings', href: '/dashboard/settings', icon: 'M12 15a3 3 0 100-6 3 3 0 000 6zM19.4 15a1.6 1.6 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.6 1.6 0 00-2.7 1.1V21a2 2 0 01-4 0v-.1a1.6 1.6 0 00-2.7-1.1l-.1.1a2 2 0 11-2.8-2.8l.1-.1A1.6 1.6 0 003 15.4H3a2 2 0 010-4h.1a1.6 1.6 0 001.1-2.7l-.1-.1a2 2 0 112.8-2.8l.1.1A1.6 1.6 0 009.6 4.6V4.5a2 2 0 014 0v.1a1.6 1.6 0 002.7 1.1l.1-.1a2 2 0 112.8 2.8l-.1.1a1.6 1.6 0 001.1 2.7h.1a2 2 0 010 4h-.1a1.6 1.6 0 00-1.4.8z' },
] as const

export function isDashboardActive(pathname: string, href: string) {
  return href === '/dashboard' ? pathname === href : pathname === href || pathname.startsWith(href + '/')
}

const adminItem = { label: 'Admin', href: '/dashboard/admin', icon: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6zM9 12l2 2 4-4' }
// Prompt 6: anyone can apply to run tournaments; the referee desk is for referees and admins.
const organiserItem = { label: 'Organiser', href: '/org', icon: 'M4 21V5l8-2 8 2v16M9 21v-5h6v5M8 9h2M14 9h2M8 13h2M14 13h2' }
const refereeItem = { label: 'Referee', href: '/referee', icon: 'M4 20l7-7M13 11l3-3M14 4l6 6-3 3-6-6zM3 21h7' }

export default function DashboardSidebar() {
  const pathname = usePathname()
  const { data: me } = useMe()
  const roles = me?.roles ?? []
  const items = [
    ...dashboardNav,
    organiserItem,
    ...(roles.includes('Referee') || roles.includes('Admin') ? [refereeItem] : []),
    ...(roles.includes('Admin') ? [adminItem] : []),
  ]
  return (
    <aside className="flex h-full w-60 shrink-0 flex-col border-r border-line bg-ink">
      <div className="flex h-[72px] items-center px-5">
        <BrandMark size="sm" href="/dashboard" />
      </div>
      <nav aria-label="Dashboard" className="flex flex-col gap-1 px-3 py-2">
        {items.map(item => {
          const active = isDashboardActive(pathname, item.href)
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? 'page' : undefined}
              className={cn(
                'ink-focus flex min-h-12 items-center gap-3 border-l-[3px] px-3 text-[15px] font-semibold',
                active ? 'border-yellow bg-yellow-tint text-chalk' : 'border-transparent text-muted hover:bg-white/[0.05] hover:text-chalk',
              )}
            >
              <svg aria-hidden width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={active ? 'text-yellow' : undefined}>
                <path d={item.icon} />
              </svg>
              {item.label}
            </Link>
          )
        })}
      </nav>
    </aside>
  )
}
