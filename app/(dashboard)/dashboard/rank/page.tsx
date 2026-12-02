import type { Metadata } from 'next'
import { brand } from '@/lib/brand'
import { RankView } from '../DashPages'

export const metadata: Metadata = { title: `Rank | ${brand.name}`, robots: { index: false } }

export default function Page() {
  return <RankView />
}
