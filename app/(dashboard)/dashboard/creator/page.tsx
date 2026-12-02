import type { Metadata } from 'next'
import { brand } from '@/lib/brand'
import { CreatorHubView } from '../DashPages'

export const metadata: Metadata = { title: `Creator hub | ${brand.name}`, robots: { index: false } }

export default function Page() {
  return <CreatorHubView />
}
