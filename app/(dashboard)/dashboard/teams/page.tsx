import type { Metadata } from 'next'
import { brand } from '@/lib/brand'
import TeamsView from './TeamsView'

export const metadata: Metadata = { title: `Teams | ${brand.name}`, robots: { index: false } }

export default function Page() {
  return <TeamsView />
}
