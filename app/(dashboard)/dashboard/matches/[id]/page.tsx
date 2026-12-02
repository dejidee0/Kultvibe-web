import type { Metadata } from 'next'
import { brand } from '@/lib/brand'
import { MatchRoom } from '../../DashPages'

export const metadata: Metadata = { title: `Match room | ${brand.name}`, robots: { index: false } }

export default function Page() {
  return <MatchRoom />
}
