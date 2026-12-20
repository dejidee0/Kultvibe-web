import { describe, expect, it } from 'vitest'
import { formatNairaCompact, samplesAllowed, showCount, threshold } from './figures'
import { isoToLagosInput, lagosInputToIso } from './lagos'
import { waitlistCountCopy } from './waitlistStats'

describe('formatNairaCompact', () => {
  it('shows headline prizes compactly', () => {
    expect(formatNairaCompact(5_000_000)).toBe('₦5M')
    expect(formatNairaCompact(1_200_000)).toBe('₦1.2M')
    expect(formatNairaCompact(2_500_000)).toBe('₦2.5M')
    expect(formatNairaCompact(750_000)).toBe('₦750K')
    expect(formatNairaCompact(10_000_000)).toBe('₦10M')
    expect(formatNairaCompact(12_500)).toBe('₦12.5K')
  })

  it('keeps small amounts such as entry fees in full', () => {
    expect(formatNairaCompact(2_000)).toBe('₦2,000')
    expect(formatNairaCompact(500)).toBe('₦500')
    expect(formatNairaCompact(0)).toBe('₦0')
  })

  it('never rounds a real amount up', () => {
    expect(formatNairaCompact(1_999_999)).toBe('₦1.99M')
    expect(formatNairaCompact(999_999)).toBe('₦999.9K')
    expect(formatNairaCompact(1_428_000)).toBe('₦1.42M')
  })

  it('marks negatives with a minus sign', () => {
    expect(formatNairaCompact(-750_000)).toBe('−₦750K')
  })
})

describe('sample gating', () => {
  it('never shows samples on production', () => {
    expect(samplesAllowed({ vercelEnv: 'production', nodeEnv: 'production' })).toBe(false)
    expect(samplesAllowed({ nodeEnv: 'production' })).toBe(false)
  })

  it('shows samples on previews (staging), locally, or with the explicit flag', () => {
    expect(samplesAllowed({ vercelEnv: 'preview', nodeEnv: 'production' })).toBe(true)
    expect(samplesAllowed({ nodeEnv: 'development' })).toBe(true)
    expect(samplesAllowed({ vercelEnv: 'production', flag: 'true' })).toBe(true)
  })
})

describe('stat thresholds', () => {
  it('uses the admin value, else the default', () => {
    expect(threshold({ WaitlistCount: 500 }, 'WaitlistCount')).toBe(500)
    expect(threshold(null, 'WaitlistCount')).toBe(25)
    expect(threshold({ TournamentEntries: -1 }, 'TournamentEntries')).toBe(4)
  })

  it('shows a count only once it reaches the threshold', () => {
    expect(showCount(3, 4)).toBe(false)
    expect(showCount(4, 4)).toBe(true)
    expect(showCount(0, 0)).toBe(false)
  })

  it('waitlist copy is qualitative below the threshold and never rounds up', () => {
    expect(waitlistCountCopy(null)).toBe('Join the KultVibe waitlist.')
    expect(waitlistCountCopy(24)).toBe('Be one of the first on KultVibe.')
    expect(waitlistCountCopy(1_249)).toBe('1,245+ people are already on the waitlist.')
    expect(waitlistCountCopy(400, 500)).toBe('Be one of the first on KultVibe.')
    expect(waitlistCountCopy(500, 500)).toBe('500+ people are already on the waitlist.')
  })
})

describe('Lagos time', () => {
  it('round-trips a datetime-local value through UTC', () => {
    expect(lagosInputToIso('2026-12-20T18:00')).toBe('2026-12-20T17:00:00.000Z')
    expect(isoToLagosInput('2026-12-20T17:00:00.000Z')).toBe('2026-12-20T18:00')
    expect(isoToLagosInput(lagosInputToIso('2027-01-01T00:30'))).toBe('2027-01-01T00:30')
  })

  it('rejects junk', () => {
    expect(lagosInputToIso('')).toBe('')
    expect(lagosInputToIso('tomorrow')).toBe('')
    expect(isoToLagosInput('nope')).toBe('')
  })
})
