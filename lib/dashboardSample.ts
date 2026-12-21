// Sample data for the screens whose APIs ship in a later phase (wallet). Shown only with a Preview
// label (SRS XCT-14), and only where samples are allowed (staging, previews, local: see lib/figures).
// Ranks, tournaments, match rooms and notifications are real now.
// Prompt 6, G: sample amounts are ×10 the original references. Prices (entry fee, credit packs) are not samples and are unchanged.

export { naira } from '@/lib/figures'

export const sampleWallet = { available: 485_000, pending: 50_000, credits: 124_000, weekIn: 175_000 }

/** Sample withdrawal shown on the slide-to-confirm (no money moves). */
export const sampleWithdrawal = 300_000

/** Sample creator earnings this month (creator hub). */
export const sampleCreatorEarnings = 1_428_000

export const sampleTransactions = [
  { id: 't1', label: 'Prize · Lagos Night Cup', date: '28 Nov', amount: 175_000 },
  { id: 't2', label: 'Gifts received', date: '27 Nov', amount: 42_000 },
  { id: 't3', label: 'Entry · CS2 Qualifiers', date: '26 Nov', amount: -2_000 },
  { id: 't4', label: 'Withdrawal to GTBank ••4417', date: '20 Nov', amount: -200_000 },
  { id: 't5', label: 'Credits bought · Popular', date: '18 Nov', amount: -5_000 },
]
