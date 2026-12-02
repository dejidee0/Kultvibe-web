// Sample account data for the dashboard previews (DashDesktop, C-series boards). Shown only
// with a Preview label until the wallet, match and notification APIs exist (SRS XCT-14).

export const sampleAccount = {
  handle: 'codemonk',
  tier: 'Savanna',
  elo: 1452,
  eloToNext: 98,
  nextTier: 'Lion',
  nationalRank: 214,
  wallet: { available: 48500, pending: 5000, credits: 12400, weekIn: 17500 },
}

export const sampleNextMatch = {
  id: 'cs2-r16',
  tournament: 'CS2 Africa Qualifiers',
  round: 'Round of 16',
  bestOf: 3,
  when: 'Today, 6pm WAT',
  you: { name: 'codemonk', tier: 'Savanna', elo: 1452 },
  them: { name: 'lagoswolf', tier: 'Lion', elo: 1640 },
}

export const sampleMyTournaments = [
  { id: 'cs2-africa', name: 'CS2 Africa Qualifiers', status: 'Round of 16', group: 'active', detail: 'Next match today at 6pm · vs lagoswolf · Best of 3', action: 'Open match room', href: '/dashboard/matches/cs2-r16' },
  { id: 'eafc-league', name: 'FC 26 Lagos Cup', status: 'Registered', group: 'upcoming', detail: 'Starts 8 Dec, 6pm · Bracket drops 7 Dec', action: 'View tournament', href: '/compete/eafc-league' },
  { id: 'codm-cup', name: 'CODM Campus Clash', status: 'Check-in open', group: 'upcoming', detail: 'Check in before 5:45pm or your team forfeits', action: 'Check in', href: '/compete/codm-cup' },
  { id: 'pubg-royale', name: 'PUBG Naija Royale', status: 'Paid out', group: 'past', detail: 'Finished 3rd · ₦40,000 prize paid', action: 'View results', href: '/compete/pubg-royale' },
]

export const sampleTransactions = [
  { id: 't1', label: 'Prize · Lagos Night Cup', date: '28 Nov', amount: 17500 },
  { id: 't2', label: 'Gifts received', date: '27 Nov', amount: 4200 },
  { id: 't3', label: 'Entry · CS2 Qualifiers', date: '26 Nov', amount: -2000 },
  { id: 't4', label: 'Withdrawal to GTBank ••4417', date: '20 Nov', amount: -20000 },
  { id: 't5', label: 'Credits bought · Popular', date: '18 Nov', amount: -5000 },
]

export const sampleNotifications = [
  { id: 'n1', kind: 'matches', title: 'Match starts soon', body: 'CS2 Africa Qualifiers vs lagoswolf', when: '2m' },
  { id: 'n2', kind: 'money', title: '₦17,500 prize paid', body: 'Lagos Night Cup · added to wallet', when: '1h' },
  { id: 'n3', kind: 'social', title: 'queenpixel went live', body: 'FC 26 Lagos Cup quarter-finals', when: '3h' },
  { id: 'n4', kind: 'matches', title: 'Dispute ruled in your favour', body: 'Map 1 result confirmed by referee', when: '1d' },
  { id: 'n5', kind: 'social', title: 'You reached Savanna', body: '+48 ELO this week', when: '2d' },
]

export const naira = (n: number) => `${n < 0 ? '−' : ''}₦${Math.abs(n).toLocaleString('en-NG')}`
