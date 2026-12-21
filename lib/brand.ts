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
  contactEmail: 'hello@kultvibe.com',
  /** Registered business address. Left empty until the owner supplies it; the footer hides the line while empty. */
  businessAddress: '' as string,
  /** Game names as tournaments and ratings store them (admin picks from this list). */
  games: ['CS2', 'FC 26', 'PUBG Mobile', 'CODM', 'Free Fire', 'Tekken 8'],
  cities: ['Lagos', 'Abuja', 'Port Harcourt', 'Ibadan', 'Other'],
  regions: ['North Central', 'North East', 'North West', 'South East', 'South South', 'South West'],
  founding: {
    badge: 'Founding',
    title: 'Founding Member',
    welcomeTitle: (n: number | null | undefined) => n ? `You're Founding Member #${n.toLocaleString('en-GB')}` : "You're a Founding Member",
    welcomeBody: 'You were here first. Your Founding badge shows next to your handle on every leaderboard, bracket and profile, for good.',
    waitlistNote: 'The first people in become Founding Members, with a numbered badge that stays on their profile for good.',
  },
  referral: {
    title: 'Bring your squad',
    body: 'Share your link. Everyone who joins with it counts towards your spot on the recruiters board.',
    whatsapp: 'Share on WhatsApp',
    copy: 'Copy link',
    copied: 'Link copied',
    shareText: 'Join me on KultVibe: tournaments, ranks and streams for Nigerian gamers.',
    rewardNote: 'Rewards for recruiters are announced at launch.',
  },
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
  legal: {
    /** "Last updated" on /terms and /privacy. Same value as the API's LegalTerms.Version (what a new account accepts). */
    publishedAt: '2026-12-06',
    /** Registered business name and RC/BN number. Empty until CAC registration: the sentence part is hidden. */
    operator: '' as string,
    draftLabel: 'Draft: pending legal review',
    consentLabel: ["I'm 18 or older and I agree to the ", 'Terms', ' and ', 'Privacy Policy'] as const,
    consentRequired: 'Tick the box to confirm you are 18 or older and accept the Terms and Privacy Policy',
    marketingLabel: 'Send me news about tournaments, features and offers (optional)',
    waitlistPrivacy: ['By joining you agree to our ', 'Privacy Policy'] as const,
    termsTitle: 'Terms of Service',
    privacyTitle: 'Privacy Policy',
    contents: 'Contents',
  },
  preview: {
    registerNote: 'Early access is invite-only right now.',
    registerNoteCta: 'Not on the list? Join the waitlist.',
    notOnList: 'Accounts are not open to everyone yet. Join the waitlist to hear first.',
  },
  foundersCup: {
    eyebrow: 'Founders Cup',
    comingTitle: 'Founders Cup coming soon',
    comingBody: 'Our first tournament is on the way. Join the waitlist and we will tell you the moment registration opens.',
    register: 'Register',
    previewCta: 'Join the waitlist to compete',
    spotsLeft: (n: number) => (n === 1 ? '1 spot left' : `${n} spots left`),
    full: 'Full',
  },
  stats: {
    // Public stat blocks below their admin-set display threshold show these instead of the number.
    earlyEntries: 'Be one of the first to register',
    registrationOpen: 'Registration open',
    places: (n: number) => `${n} places`,
  },
  boards: {
    firstOnBoard: 'Be the first on the board',
    firstOnBoardBody: 'Play a recorded match to get ranked. Everyone starts at 1000 ELO in Gravel; here is the climb to Arena King.',
  },
} as const

export type UserType = keyof typeof brand.userTypes
export type Interest = typeof brand.interests[number]
