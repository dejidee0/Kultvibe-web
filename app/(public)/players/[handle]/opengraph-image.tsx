import { ogCard, ogContentType, ogFetch, ogSize } from '@/lib/og'
import { brand } from '@/lib/brand'
import type { PublicProfile } from '@/lib/api/client'

export const size = ogSize
export const contentType = ogContentType
export const revalidate = 300
export const alt = `Player on ${brand.name}`

export default async function Image({ params }: { params: Promise<{ handle: string }> }) {
  const handle = decodeURIComponent((await params).handle)
  const p = /^[A-Za-z0-9_.-]{1,40}$/.test(handle) ? await ogFetch<PublicProfile>(`/api/players/${encodeURIComponent(handle)}`) : null
  if (!p) return ogCard({ eyebrow: 'Player', title: handle.slice(0, 40), detail: brand.oneLiner })
  const wins = p.ratings.reduce((s, r) => s + r.wins, 0)
  const losses = p.ratings.reduce((s, r) => s + r.losses, 0)
  const champion = p.placements.find(pl => pl.place === 1)
  return ogCard({
    eyebrow: [p.isFoundingMember ? (p.foundingNumber ? `Founding Member #${p.foundingNumber}` : 'Founding Member') : null, p.city].filter(Boolean).join(' · ') || 'Player',
    title: p.handle ?? handle,
    stat: `${p.overall.label ?? 'Gravel'} · ${p.overall.elo.toLocaleString('en-NG')} ELO`,
    detail: champion ? `Won ${champion.tournamentTitle}` : wins + losses > 0 ? `${wins}–${losses} record${p.mainGame ? ` · ${p.mainGame}` : ''}` : p.mainGame ? `Plays ${p.mainGame}` : null,
  })
}
