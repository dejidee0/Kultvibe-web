export const brand = {
  name: 'KultVibe',
  tagline: 'Compete. Stream. Earn.',
  oneLiner: "KultVibe is where Africa's gamers and creators compete, stream, and get paid.",
  siteTitle: 'KultVibe | Compete. Stream. Earn.',
  siteDescription: "Join the KultVibe waitlist. Africa's home for gamers and creators to compete in tournaments, stream live, get gifted, and earn.",
  userTypes: {
    Gamer: {
      label: "I'm a gamer",
      description: 'Compete in tournaments, climb the ranks, stream your games and get gifted live.',
    },
    Creator: {
      label: "I'm a creator",
      description: 'Stream, grow your audience, and earn from live gifts and brand deals.',
    },
    Brand: {
      label: "I'm a brand",
      description: "Work with Africa's gamers and creators.",
    },
  },
  interests: ['Music', 'Tech', 'Lifestyle'],
  interestsLabel: 'Vote for what we build next',
  interestsHelper: 'Optional. Pick up to 3.',
  location: 'Lagos, Nigeria',
  searchPlaceholder: 'Search streams, tournaments, creators...',

  // ---- Copy for the rebuilt pages (from the approved boards in docs/design) ----
  cta: {
    joinWaitlist: 'Join the waitlist',
    logIn: 'Log in',
    seeTournaments: 'See tournaments',
  },
  sampleNote: 'Sample data',
  waitlist: {
    title: 'Get in early',
    subtitle: 'First access to tournaments, streaming and brand deals.',
    iAmA: 'I am a',
    successTitle: "You're in.",
    privacyNote: 'We email you once when your spot opens. No spam.',
    loginTitle: 'Accounts open soon',
    accountsLater: 'Accounts open at launch. Join the waitlist for first access.',
    goToLogin: 'Go to log in',
    notYet: 'Not on the list yet?',
  },
  home: {
    eyebrow: 'Nigeria · Gamers · Creators · Brands',
    heroLines: ['Play.', 'Stream.', 'Earn.'],
    heroBody: 'Enter tournaments, go live, get gifted by your fans and land brand deals. All paid out in naira.',
    featuredLabel: 'Featured',
    pillars: [
      { key: 'compete', title: 'Compete', body: 'Free and paid tournaments with brackets, ranks from Gravel to Arena King, and referees who settle disputes fairly.', cta: 'Find a tournament', href: '/compete', accent: '#A3A39E' },
      { key: 'stream', title: 'Stream', body: 'Go live from your phone or PC. Chat, battles and eight African gifts make every stream feel like a night out.', cta: 'Watch live', href: '/streams', accent: '#FFD800' },
      { key: 'earn', title: 'Earn', body: 'Win prize money, collect gifts and take brand deals. Withdraw to your bank in naira.', cta: 'See how it pays', href: '#earn', accent: '#3DDC84' },
    ],
    liveNow: 'Live now',
    allStreams: 'All streams',
    earnEyebrow: 'How earning works',
    earnTitle: ['Fans gift.', 'You get paid.'],
    earnBody: 'Viewers send gifts during your stream. You receive 70% of what they paid, in naira, straight to your bank after a one-time identity check.',
    topPlayers: 'Top players',
    fullLeaderboard: 'Full leaderboard',
    brandsEyebrow: 'For brands',
    brandsTitle: 'Reach gamers where they play',
    brandsBody: 'Post a deal, review verified creators and pay through escrow. Funds release when the work is delivered.',
    brandsCta: 'Become a brand partner',
    earlyTitle: 'Get in early.',
    earlyBody: 'Join the waitlist and be first into the first tournaments.',
    earlyButton: 'Join',
  },
} as const

export type UserType = keyof typeof brand.userTypes
export type Interest = typeof brand.interests[number]
