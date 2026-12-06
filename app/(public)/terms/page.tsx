import type { Metadata } from 'next'
import LegalPage from '@/components/site/LegalPage'
import { brand } from '@/lib/brand'

export const dynamic = 'force-static'

export const metadata: Metadata = {
  title: `${brand.legal.termsTitle} | ${brand.name}`,
  description: `KultVibe ${brand.legal.termsTitle}.`,
  alternates: { canonical: '/terms' },
}

export default function Page() {
  return <LegalPage doc="terms" />
}
