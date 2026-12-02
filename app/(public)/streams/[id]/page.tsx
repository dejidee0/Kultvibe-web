import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { brand } from '@/lib/brand'
import { getStreamById, streamsData } from '@/lib/streamsData'
import StreamWatchClient from './StreamWatchClient'

export function generateStaticParams() {
  return streamsData.map(s => ({ id: s.id }))
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const s = getStreamById((await params).id)
  return { title: s ? `${s.title.split('—')[0].trim()} | ${brand.name}` : `Stream | ${brand.name}` }
}

export default async function StreamWatchPage({ params }: { params: Promise<{ id: string }> }) {
  const stream = getStreamById((await params).id)
  if (!stream) notFound()
  return <StreamWatchClient stream={stream} />
}
