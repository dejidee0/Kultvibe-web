import type { Metadata } from 'next'
import { brand } from '@/lib/brand'
import PlayerProfileClient from './PlayerProfileClient'

export async function generateMetadata({ params }: { params: Promise<{ handle: string }> }): Promise<Metadata> {
  const handle = decodeURIComponent((await params).handle)
  return { title: `${handle} | ${brand.name}`, description: `${handle}'s ranks, matches and achievements on ${brand.name}.` }
}

export default async function PlayerProfilePage({ params }: { params: Promise<{ handle: string }> }) {
  return <PlayerProfileClient handle={decodeURIComponent((await params).handle)} />
}
