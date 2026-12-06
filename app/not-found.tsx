import type { Metadata } from 'next'
import PublicHeader from '@/components/layout/PublicHeader'
import PublicFooter from '@/components/layout/PublicFooter'
import { LazyAuthModal as AuthModal } from '@/components/ui/LazyOverlays'
import NotFoundBoard from '@/components/site/NotFoundBoard'
import { brand } from '@/lib/brand'

// Reference: NotFoundMobile / NotFoundDesktop.
export const metadata: Metadata = { title: `Page not found | ${brand.name}`, robots: { index: false } }

export default function NotFound() {
  return (
    <div className="flex min-h-dvh flex-col bg-ink">
      <PublicHeader />
      <NotFoundBoard />
      <PublicFooter />
      <AuthModal />
    </div>
  )
}
