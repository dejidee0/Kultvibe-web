// Sample data for the screens whose APIs ship in a later phase (wallet, match room). Shown only
// with a Preview label (SRS XCT-14). Ranks, tournaments and notifications are real now.

export const sampleWallet = { available: 48500, pending: 5000, credits: 12400, weekIn: 17500 }

export const sampleNextMatch = {
  id: 'cs2-r16',
  tournament: 'CS2 Africa Qualifiers',
  round: 'Round of 16',
  bestOf: 3,
  when: 'Today, 6pm WAT',
  you: { name: 'you', tier: 'Savanna', elo: 1452 },
  them: { name: 'lagoswolf', tier: 'Lion', elo: 1640 },
}

export const sampleTransactions = [
  { id: 't1', label: 'Prize · Lagos Night Cup', date: '28 Nov', amount: 17500 },
  { id: 't2', label: 'Gifts received', date: '27 Nov', amount: 4200 },
  { id: 't3', label: 'Entry · CS2 Qualifiers', date: '26 Nov', amount: -2000 },
  { id: 't4', label: 'Withdrawal to GTBank ••4417', date: '20 Nov', amount: -20000 },
  { id: 't5', label: 'Credits bought · Popular', date: '18 Nov', amount: -5000 },
]

export const naira = (n: number) => `${n < 0 ? '−' : ''}₦${Math.abs(n).toLocaleString('en-NG')}`
