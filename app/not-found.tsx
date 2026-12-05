import Image from 'next/image'
import Link from 'next/link'
import type { Metadata } from 'next'
import PublicHeader from '@/components/layout/PublicHeader'
import PublicFooter from '@/components/layout/PublicFooter'
import { LazyAuthModal as AuthModal } from '@/components/ui/LazyOverlays'
import { brand } from '@/lib/brand'
import { heroImages } from '@/lib/media'

// Reference: NotFoundMobile / NotFoundDesktop.
export const metadata: Metadata = { title: `Page not found | ${brand.name}`, robots: { index: false } }

export default function NotFound() {
  return (
    <div className="flex min-h-dvh flex-col bg-ink">
      <PublicHeader />
      <main id="main" className="relative flex flex-1 items-center overflow-hidden">
        <Image src={heroImages.trophy} alt="" fill sizes="100vw" className="object-cover opacity-30" />
        <div aria-hidden className="absolute inset-0 bg-[linear-gradient(90deg,#0C0C0D_35%,rgba(12,12,13,.6))]" />
        <div className="relative mx-auto w-full max-w-[1440px] px-5 py-20 md:px-10 desk:px-20">
          <div className="ink-display tabular text-[120px] leading-none text-yellow lg:text-[200px]">404</div>
          <h1 className="ink-display mt-2 text-[56px] lg:text-[96px]">Out of bounds.</h1>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-chalk-muted lg:text-lg">This page doesn&apos;t exist or was moved. The tournament or player may have changed their link.</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href="/" className="ink-focus ink-arena-cut inline-flex min-h-14 items-center bg-yellow pl-7 pr-10 text-base font-bold uppercase tracking-[0.04em] text-ink">Back to home</Link>
            <Link href="/compete" className="ink-focus inline-flex min-h-14 items-center rounded-ink border-2 border-chalk px-7 text-base font-bold uppercase tracking-[0.04em]">Find a tournament</Link>
          </div>
        </div>
      </main>
      <PublicFooter />
      <AuthModal />
    </div>
  )
}
