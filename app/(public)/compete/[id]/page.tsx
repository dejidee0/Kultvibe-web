import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { brand } from '@/lib/brand'
import { getTournamentById, tournamentsData } from '@/lib/tournamentsData'
import TournamentDetailClient from './TournamentDetailClient'

export function generateStaticParams() {
  return tournamentsData.map(t => ({ id: t.id }))
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const t = getTournamentById((await params).id)
  return { title: t ? `${t.name} | ${brand.name}` : `Tournament | ${brand.name}` }
}

export default async function TournamentDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const tournament = getTournamentById((await params).id)
  if (!tournament) notFound()
  return <TournamentDetailClient tournament={tournament} />
}
