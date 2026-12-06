import Image from 'next/image'
import Link from 'next/link'
import { heroImages } from '@/lib/media'

// Reference: NotFoundMobile / NotFoundDesktop. Used by app/not-found.tsx and by pages whose
// record is missing (a player handle that does not exist).

export default function NotFoundBoard({ title = 'Out of bounds.', body = "This page doesn't exist or was moved. The tournament or player may have changed their link.", as: Tag = 'main', secondary = { label: 'Find a tournament', href: '/compete' } }: {
  title?: string; body?: string; as?: 'main' | 'section'; secondary?: { label: string; href: string }
}) {
  return (
    <Tag id={Tag === 'main' ? 'main' : undefined} data-not-found className="relative flex flex-1 items-center overflow-hidden">
      <Image src={heroImages.trophy} alt="" fill sizes="100vw" className="object-cover opacity-30" />
      <div aria-hidden className="absolute inset-0 bg-[linear-gradient(90deg,#0C0C0D_35%,rgba(12,12,13,.6))]" />
      <div className="relative mx-auto w-full max-w-[1440px] px-5 py-20 md:px-10 desk:px-20">
        <div className="ink-display tabular text-[120px] leading-none text-yellow lg:text-[200px]">404</div>
        <h1 className="ink-display mt-2 break-words text-[56px] lg:text-[96px]">{title}</h1>
        <p className="mt-4 max-w-xl break-words text-base leading-relaxed text-chalk-muted lg:text-lg">{body}</p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Link href="/" className="ink-focus ink-arena-cut inline-flex min-h-14 items-center bg-yellow pl-7 pr-10 text-base font-bold uppercase tracking-[0.04em] text-ink">Back to home</Link>
          <Link href={secondary.href} className="ink-focus inline-flex min-h-14 items-center rounded-ink border-2 border-chalk px-7 text-base font-bold uppercase tracking-[0.04em]">{secondary.label}</Link>
        </div>
      </div>
    </Tag>
  )
}
