import Image from 'next/image'
import Link from 'next/link'
import { brand } from '@/lib/brand'
import { cn } from '@/lib/cn'

/** K mark + KULTVIBE wordmark (HomeDesktop / HomeMobile). */
export default function BrandMark({ href = '/', size = 'md', wordmark = 'always', className }: {
  href?: string
  size?: 'sm' | 'md'
  /** "xs-up" hides the wordmark below 390px so the mobile header fits at 320. */
  wordmark?: 'always' | 'xs-up' | 'never'
  className?: string
}) {
  const h = size === 'sm' ? 24 : 30
  return (
    <Link href={href} aria-label={`${brand.name} home`} className={cn('ink-focus flex min-h-touch shrink-0 items-center gap-2.5', className)}>
      <Image src="/brand/k-mark.png" alt="" width={Math.round((h * 336) / 264)} height={h} loading="eager" />
      {wordmark !== 'never' && (
        <span className={cn('ink-display tracking-[0.06em] text-chalk', size === 'sm' ? 'text-[22px]' : 'text-[28px]', wordmark === 'xs-up' && 'hidden xs:inline')}>
          {brand.name}
        </span>
      )}
    </Link>
  )
}
