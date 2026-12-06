import type { Metadata } from 'next'
import LegalPage from '@/components/site/LegalPage'
import { brand } from '@/lib/brand'

export const dynamic = 'force-static'

export const metadata: Metadata = {
  title: `${brand.legal.privacyTitle} | ${brand.name}`,
  description: `KultVibe ${brand.legal.privacyTitle}.`,
  alternates: { canonical: '/privacy' },
}

export default function Page() {
  return <LegalPage doc="privacy" />
}
