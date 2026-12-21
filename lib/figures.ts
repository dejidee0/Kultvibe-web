import { brand } from '@/lib/brand'

// Money and stat display rules (Prompt 6, G).
// - Headline naira figures are compact: ₦5M, ₦1.2M, ₦750K. Smaller amounts stay in full (₦2,000).
// - Compact figures round DOWN, never up, so a real amount is never shown as more than it is.
// - Sample figures (wallet, earnings, analytics) appear only on staging, previews and design references.
// - A public stat block shows its real number only once it reaches the admin-set threshold.

const trim = (n: number, places: number) => {
  const f = 10 ** places
  return (Math.floor(n * f + 1e-9) / f).toFixed(places).replace(/\.?0+$/, '')
}

/** ₦5,000,000 → "₦5M", ₦1,250,000 → "₦1.25M", ₦750,000 → "₦750K", ₦2,000 → "₦2,000". */
export function formatNairaCompact(amount: number): string {
  const sign = amount < 0 ? '−' : ''
  const n = Math.abs(amount)
  if (n >= 1_000_000_000) return `${sign}₦${trim(n / 1_000_000_000, 2)}B`
  if (n >= 1_000_000) return `${sign}₦${trim(n / 1_000_000, 2)}M`
  if (n >= 10_000) return `${sign}₦${trim(n / 1_000, 1)}K`
  return `${sign}₦${Math.floor(n).toLocaleString('en-NG')}`
}

/** Full naira with grouping: ₦48,500. */
export const naira = (n: number) => `${n < 0 ? '−' : ''}₦${Math.abs(n).toLocaleString('en-NG')}`

type SampleEnv = { vercelEnv?: string; nodeEnv?: string; flag?: string }

/** True on Vercel previews (staging is the dev branch preview), local development, or with NEXT_PUBLIC_SHOW_SAMPLES=true. */
export function samplesAllowed({ vercelEnv, nodeEnv, flag }: SampleEnv): boolean {
  if (flag === 'true') return true
  if (vercelEnv) return vercelEnv !== 'production'
  return nodeEnv !== 'production'
}

/** Build-time: sample figures render here (never on production pages). */
export const showSamples = samplesAllowed({
  vercelEnv: process.env.NEXT_PUBLIC_VERCEL_ENV,
  nodeEnv: process.env.NODE_ENV,
  flag: process.env.NEXT_PUBLIC_SHOW_SAMPLES,
})

/** Public stat blocks (must match the API's StatBlocks) and the defaults used when the config call fails. */
export const statBlocks = { WaitlistCount: 25, TournamentEntries: 4 } as const
export type StatBlock = keyof typeof statBlocks

export function threshold(thresholds: Record<string, number> | null | undefined, block: StatBlock): number {
  const v = thresholds?.[block]
  return typeof v === 'number' && Number.isFinite(v) && v >= 0 ? v : statBlocks[block]
}

/** True when a real count may be shown: it has reached the block's threshold. */
export const showCount = (count: number, min: number) => count >= Math.max(0, min) && count > 0

type EntriesInput = { registeredCount: number; capacity: number }

/**
 * Tournament entries stat block. Below the threshold it shows qualitative copy and no spots-left
 * figure (that would reveal the count). "Full" is always shown: it is a fact, not a number.
 */
export function entriesCopy(t: EntriesInput, min: number) {
  const shown = showCount(t.registeredCount, min)
  const left = Math.max(0, t.capacity - t.registeredCount)
  return {
    shown,
    full: left === 0,
    taken: shown ? `${t.registeredCount} of ${t.capacity} places taken` : brand.stats.earlyEntries,
    short: shown ? `${t.registeredCount} / ${t.capacity} players` : brand.stats.places(t.capacity),
    spots: left === 0 ? brand.foundersCup.full : shown ? brand.foundersCup.spotsLeft(left) : brand.stats.registrationOpen,
  }
}
