import type { Metadata } from 'next'
import { brand } from '@/lib/brand'
import ReferralsView from './ReferralsView'

export const metadata: Metadata = { title: `Referrals | ${brand.name}`, robots: { index: false } }

export default function Page() {
  return <ReferralsView />
}
