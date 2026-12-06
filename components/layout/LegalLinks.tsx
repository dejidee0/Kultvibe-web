import Link from 'next/link'
import { brand } from '@/lib/brand'
import { cn } from '@/lib/cn'

/** "Terms · Privacy · hello@kultvibe.com": in the public footer, the auth screens and the dashboard. */
export default function LegalLinks({ className }: { className?: string }) {
  const item = 'ink-focus inline-flex min-h-touch items-center hover:text-chalk'
  return (
    <nav aria-label="Legal" className={cn('flex flex-wrap items-center gap-x-2 text-xs text-muted', className)}>
      <Link href="/terms" className={item}>Terms</Link>
      <span aria-hidden>·</span>
      <Link href="/privacy" className={item}>Privacy</Link>
      <span aria-hidden>·</span>
      <a href={`mailto:${brand.contactEmail}`} className={item}>{brand.contactEmail}</a>
    </nav>
  )
}
