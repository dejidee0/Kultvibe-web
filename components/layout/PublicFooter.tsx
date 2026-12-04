import Link from 'next/link'
import { brand } from '@/lib/brand'
import BrandMark from './shell/BrandMark'

// Reference: HomeDesktop / HomeMobile footer. Only routes that exist are linked;
// Terms and Privacy join when those pages are built.
const links = [
  { label: 'Creators', href: '/creators' },
  { label: 'Community', href: '/community' },
  { label: 'Leaderboards', href: '/leaderboards' },
]

export default function PublicFooter() {
  return (
    <footer role="contentinfo" className="relative z-10 border-t border-line bg-ink px-5 pb-10 pt-8 text-sm text-muted md:px-10 md:py-12 desk:px-20">
      <div className="flex flex-col gap-3.5 md:flex-row md:items-center md:justify-between">
        <BrandMark size="sm" />
        <nav aria-label="Footer" className="flex flex-wrap gap-x-6">
          {links.map(link => (
            <Link key={link.href} href={link.href} className="ink-focus flex min-h-touch items-center hover:text-chalk">
              {link.label}
            </Link>
          ))}
        </nav>
        <address className="flex flex-col gap-1 not-italic md:items-end">
          <a href={`mailto:${brand.contactEmail}`} className="ink-focus flex min-h-touch items-center hover:text-chalk">{brand.contactEmail}</a>
          <span>{brand.location}</span>
          {/* Registered business address: filled in brand.businessAddress when the owner supplies it. */}
          {brand.businessAddress && <span>{brand.businessAddress}</span>}
        </address>
      </div>
    </footer>
  )
}
