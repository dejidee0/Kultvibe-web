import { ogCard, ogContentType, ogFetch, ogSize } from '@/lib/og'
import { brand } from '@/lib/brand'
import type { TournamentDetail } from '@/lib/api/client'
import { entriesCopy, threshold } from '@/lib/figures'
import { getStatThresholds } from '@/lib/waitlistStats'

export const size = ogSize
export const contentType = ogContentType
export const revalidate = 300
export const alt = `Tournament on ${brand.name}`

const when = (iso: string) => new Date(iso).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', timeZone: 'Africa/Lagos' })

export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const [t, thresholds] = await Promise.all([/^[0-9a-f-]{36}$/i.test(id) ? ogFetch<TournamentDetail>(`/api/tournaments/${id}`) : Promise.resolve(null), getStatThresholds()])
  if (!t) return ogCard({ eyebrow: 'Compete', title: 'Tournaments', stat: 'Free entry', detail: brand.oneLiner })
  const prize = t.prizeBreakdown?.[0] ?? t.prizeDescription
  return ogCard({
    eyebrow: [t.game, t.platform].filter(Boolean).join(' · '),
    title: t.title ?? 'Tournament',
    stat: t.status === 'Completed' && t.placements?.[0] ? `Champion: ${t.placements[0].player.handle}` : `${when(t.startsAt)} · ${entriesCopy(t, threshold(thresholds, 'TournamentEntries')).spots}`,
    detail: prize ? `Prize: ${prize}` : 'Free entry',
  })
}
