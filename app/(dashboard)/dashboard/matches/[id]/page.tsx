import type { Metadata } from 'next'
import { brand } from '@/lib/brand'
import MatchRoomView from './MatchRoomView'

export const metadata: Metadata = { title: `Match room | ${brand.name}`, robots: { index: false } }

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  return <MatchRoomView id={(await params).id} />
}
