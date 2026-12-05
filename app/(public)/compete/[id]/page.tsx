import type { Metadata } from 'next'
import { brand } from '@/lib/brand'
import TournamentDetailClient from './TournamentDetailClient'

export const metadata: Metadata = { title: `Tournament | ${brand.name}`, description: brand.siteDescription }

export default async function TournamentDetailPage({ params }: { params: Promise<{ id: string }> }) {
  return <TournamentDetailClient id={(await params).id} />
}
