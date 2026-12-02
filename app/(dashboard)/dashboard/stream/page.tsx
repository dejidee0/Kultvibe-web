import type { Metadata } from 'next'
import { brand } from '@/lib/brand'
import { GoLiveView } from '../DashPages'

export const metadata: Metadata = { title: `Go live | ${brand.name}`, robots: { index: false } }

export default function Page() {
  return <GoLiveView />
}
