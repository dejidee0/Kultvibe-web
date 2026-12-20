import { ogCard } from '@/lib/og'
import { brand } from '@/lib/brand'
import { getStatThresholds, getWaitlistCount, waitlistCountCopy } from '@/lib/waitlistStats'
import { entriesCopy, threshold } from '@/lib/figures'
import type { TournamentItem } from '@/lib/api/client'
import { ogFetch } from '@/lib/og'

// Home page share card (set in app/(public)/page.tsx metadata). Key stat: the featured
// tournament if there is one, otherwise the waitlist count.
export const revalidate = 300

export async function GET() {
  const [featured, count, thresholds] = await Promise.all([ogFetch<TournamentItem | null>('/api/tournaments/featured'), getWaitlistCount(), getStatThresholds()])
  return ogCard({
    eyebrow: brand.home.eyebrow,
    title: brand.tagline,
    stat: featured ? `${featured.title}: ${entriesCopy(featured, threshold(thresholds, 'TournamentEntries')).spots}` : waitlistCountCopy(count, threshold(thresholds, 'WaitlistCount')),
    detail: brand.oneLiner,
  })
}
