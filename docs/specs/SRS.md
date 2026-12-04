# KultVibe — Software Requirements Specification (SRS) v3.0

Nov 30, 2026 · @mike

## 1. Purpose and what changed from v2.0

KultVibe is where African gamers and creators compete, stream and get paid, and where brands pay them to do it. This SRS replaces the six-vertical framing of Master Plan v2.0 with three pillars: **Compete, Stream, Earn**.

It is the requirements baseline for every later phase. Anything not written here is not in scope. Where this document and Master Plan v2.0 disagree, this document wins. The owner, Adedeji Ifedayo Michael, is the sole decision maker and builder (backend, frontend and UI/UX); every change is recorded here before it is built.

**What changes from v2.0**

- Six verticals (Gaming, Tech, Music, Lifestyle, Streaming, Creator) are no longer product pillars. They become optional content categories and interest votes.
- Three user types are formalised: Gamer, Creator, Brand. v2.0 had no Brand account type until Phase 5; this SRS defines it from the start.
- CTF, hackathons and the Tech rank ladder (v2.0 Phase 6) move to the backlog.
- Brand deals open to any streamer who meets the creator thresholds, not only people who identify as creators.
- Phase 1 scope is unchanged and already live: waitlist, public preview pages, real signup count.

**What does not change**

- Every route that exists today stays: `/`, `/discover`, `/compete`, `/compete/[id]`, `/streams`, `/streams/[id]`, `/leaderboards`, `/creators`, `/community`, `/players/[handle]`, `/login`, `/register` and the `/dashboard/*` pages.
- The Vibe Credits economy numbers, rank ladder, API envelope and tech stack stay as locked in v2.0, except hosting (SmarterASP, not Railway).
- The legacy `Vertical` enum and `PrimaryVertical` column stay forever for stored-data compatibility.

## 2. Product definition: Compete, Stream, Earn

Each pillar is a loop that pays someone. The pillars reinforce each other, so a user who enters through one is pulled into the others.

| Pillar | What happens | Who it serves | Where money moves | Routes today |
| --- | --- | --- | --- | --- |
| Compete | Enter tournaments, play verified matches, earn an ELO rank, climb leaderboards | Gamers; organisers | Entry fees in, prizes out, 10% platform rake on the prize pool | `/compete`, `/compete/[id]`, `/leaderboards`, `/players/[handle]`, `/dashboard/tournaments`, `/dashboard/matches/[id]`, `/dashboard/rank` |
| Stream | Go live, watch, chat, send gifts, battle for gifts, watch VODs | Gamers and creators on stage; fans | Fans buy Vibe Credits, send gifts; creator keeps 70%, platform 30% | `/streams`, `/streams/[id]`, `/creators`, `/community`, `/dashboard/stream` |
| Earn | Hold a wallet, withdraw naira, win brand deals, refer friends | Gamers, creators, brands | Withdrawals out; brand deals pay creators, platform takes 15%; subscriptions 20% | `/dashboard/wallet`, `/dashboard/creator` (no public page yet) |

**How the pillars feed each other.** Tournaments produce moments worth streaming. Streams give fans a way to back players and creators with gifts. Gifts, prizes and brand deals produce income, and income is what makes a person stay, rank up and compete again. Brands pay for access to that audience, which funds bigger prize pools.

**What KultVibe is not**

- Not a game publisher or game store. It runs events and streams for games players already own.
- Not a general social network. Community exists to support competing and streaming.
- Not a betting or lottery product. Entry-fee tournaments with skill-based prizes only; paid entry is built and rolled out on the Phase 3 schedule, and the state gaming licence is obtained after the build (decision D3, Section 11).
- Not a Music, Tech or Lifestyle platform in this release. Those are backlog items users vote on.

**Route gap, resolved.** The Earn pillar has no public page and Brands have no entry point on the site. This SRS does not change any existing route. A single new `/brands` page is the only addition, approved as decision D5 (Section 11).

## 3. Users and roles

There are exactly three user types a person picks at signup, plus three operational roles that staff and partners hold. One account can hold more than one capability, for example a gamer who also streams.

**Primary user types**

| Type | Who they are | What they want | First pillar | Typical journey |
| --- | --- | --- | --- | --- |
| Gamer | Competitive mobile, console and PC players in Nigeria first, then Africa | Real competition, a rank that means something, prize money | Compete | Join waitlist, register, enter a free tournament, win, build an ELO, start streaming, withdraw |
| Creator | Influencers, entertainers and content makers who use live video | An audience that pays them, brand work, a media kit | Stream | Register, go live, receive gifts, reach creator thresholds, apply for brand deals |
| Brand | Companies that want African gaming and creator audiences | Reach, sponsorship, vetted creators | Earn | Register a brand account, post a deal, review applications, pay, track delivery |

**Operational roles**

| Role | Responsibility | Introduced |
| --- | --- | --- |
| Org admin | Creates and runs tournaments for an organisation; manages roster and payouts | Phase 3 |
| Referee | Resolves disputed matches within a 2-hour SLA using submitted evidence | Phase 3 |
| Platform admin | Users, transactions, disputes, settings, feature flags | Phase 1 (Basic auth), Phase 2 (role) |

**Rules**

- Signup asks for user type. A missing type defaults to Gamer. Brand signup requires a company name.
- A Gamer or Creator becomes eligible for brand deals after reaching the creator thresholds: 500+ followers, 10+ streams and an account at least 30 days old. These thresholds come from v2.0 and apply to anyone who streams, not only people labelled Creator.
- Capabilities are additive. Being a Gamer who streams does not need a second account.
- Brand accounts are verified by a platform admin before they can post deals or spend money.

## 4. Compete requirements

Compete must make results trustworthy. A player has to believe the bracket, the score and the payout, or nothing else on the platform matters. Priority: M = must have, S = should have.

| ID | Requirement | Phase | Pri |
| --- | --- | --- | --- |
| CMP-01 | Browse tournaments with filters for game, region, status, prize range and search | 1 preview, 2 real | M |
| CMP-02 | Tournament detail shows format, prize breakdown, rules, schedule and bracket | 1 preview, 2 real | M |
| CMP-03 | Register for a free tournament; registration closes at the deadline or when full; optional minimum ELO gate | 2 | M |
| CMP-04 | Paid entry through Flutterwave; entry fees held in escrow until the tournament completes | 3 | M |
| CMP-05 | Org admins create tournaments with single elimination, double elimination, round robin or group stage; solo (1) or squad (4) | 3 | M |
| CMP-06 | Bracket generates automatically when a tournament starts | 3 | M |
| CMP-07 | Both players submit a score with evidence; matching scores confirm the match automatically | 3 | M |
| CMP-08 | Mismatched scores or a player request opens a dispute; an unresponsive opponent triggers a walkover | 3 | M |
| CMP-09 | Referee queue ordered by SLA urgency; ruling within 2 hours; warning sent when under 30 minutes remain | 3 | M |
| CMP-10 | A confirmed result or ruling updates ELO and pays out in one atomic step | 3 | M |
| CMP-11 | ELO tracked per game, starting at 1000, K-factor 32 below 2100 and 16 above; every change stored in history | 2 | M |
| CMP-12 | Rank tier and progress to the next tier shown on dashboard and profile | 2 | M |
| CMP-13 | Leaderboards for global, region and period (weekly, monthly), with a per-game filter | 2 | M |
| CMP-14 | Public player profile with stats, match history, achievements and team | 2 | M |
| CMP-15 | Teams: create, invite by handle, roster management | 2 | S |
| CMP-16 | Achievements with progress and an optional Vibe Credit reward | 2 | S |
| CMP-17 | Winners credited the prize minus the 10% platform rake on the prize pool | 3 | M |

```latex
E_1 = \frac{1}{1 + 10^{(R_2 - R_1)/400}} \qquad R_1' = R_1 + K\,(S - E_1)
```

S is 1 for a win and 0 for a loss. Rank tiers, lowest to highest: Gravel, CopperShield, IronFang, Savanna, Lion, Obsidian, DiamondFang, ArenaKing.

**Gap in v2.0.** The tier names are fixed but the ELO threshold for each tier is not defined anywhere. Decision D2 (Section 11) sets the eight thresholds.

## 5. Stream requirements

Stream is the shared stage: gamers stream their play, creators stream everything else, and fans pay to back them. Gifting is the feature that sets KultVibe apart, so it must feel instant and fair.

| ID | Requirement | Phase | Pri |
| --- | --- | --- | --- |
| STR-01 | Browse live and recent streams with category and region filters; a category is a content tag, not a product pillar | 1 preview, 4 real | M |
| STR-02 | A streamer gets an RTMP stream key from Mux, goes live from OBS, can rotate the key, and the key is never exposed to anyone else | 4 | M |
| STR-03 | Viewers watch over HLS in the browser on mobile and desktop; the viewer count is shown to the streamer | 4 | M |
| STR-04 | Live chat in real time over SignalR with system, gift and badge message types | 4 | M |
| STR-05 | Follow and unfollow; followers are notified when a streamer goes live | 4 | M |
| STR-06 | Eight gifts at fixed Vibe Credit prices (Section 6); sending a gift deducts credits and credits the creator in one atomic step | 4 | M |
| STR-07 | Gift animations on every viewer's screen; three identical gifts in a row from one sender trigger a combo; Kult Queen triggers a 3-second full-screen takeover | 4 | M |
| STR-08 | Gift battles: two streamers, 60 seconds, live race bar, winner announced | 4 | S |
| STR-09 | Streams save automatically as VODs; streamers can create clips and delete VODs | 4 | M |
| STR-10 | Stream analytics: peak and average viewers, gift revenue, new followers, viewers by minute | 4 | S |
| STR-11 | Top-gifter leaderboard per creator for week, month and all time, with supporter badges | 4 | S |
| STR-12 | Monthly paid subscriptions to a creator; platform keeps 20% | 4 | S |
| STR-13 | Chat moderation: report a message, mute or ban a user from a channel, and admin takedown of a stream | 4 | M |
| STR-14 | A tournament can be stream-enabled and linked to its live stream | 4 | S |
| STR-15 | Until a feature is live, sample streams are clearly labelled Preview, with no simulated viewer counts, no fake live timers and no wallet claims | 1 | M |

**Note on STR-13.** v2.0 has no moderation requirement. A live chat with real money and public video needs one from the first day of Phase 4, so it is added here as a must-have.

## 6. Earn requirements

Earn is every place naira moves. It carries the highest risk on the platform, so it has the strictest rules: nothing is credited twice, nothing is lost, and every movement is traceable.

**Locked Vibe Credit packages (from v2.0)**

| Package | Price (NGN) | Credits | Naira per credit |
| --- | --- | --- | --- |
| Starter | 500 | 1,000 | 0.50 |
| Standard | 2,000 | 5,000 | 0.40 |
| Popular | 5,000 | 15,000 | 0.33 |
| Power | 15,000 | 50,000 | 0.30 |
| Elite | 50,000 | 200,000 | 0.25 |

**Locked gifts (from v2.0).** Creator receives 70% and the platform 30%, valued at 0.50 naira per credit.

| Gift | Credits | Creator gets (NGN) | Platform gets (NGN) |
| --- | --- | --- | --- |
| Drum Drop | 500 | 175 | 75 |
| Jollof Flame | 1,500 | 525 | 225 |
| Naija Lion | 5,000 | 1,750 | 750 |
| Afro Crown | 10,000 | 3,500 | 1,500 |
| Lagos Storm | 25,000 | 8,750 | 3,750 |
| Diamond Fang | 50,000 | 17,500 | 7,500 |
| Pan-Africa | 100,000 | 35,000 | 15,000 |
| Kult Queen | 500,000 | 175,000 | 75,000 |

**Platform rates (from v2.0):** tournament rake 10% of the prize pool, gifts 30%, brand deals 15%, subscriptions 20%.

**Problem in the locked numbers, and the fix.** Gifts pay creators at 0.50 naira per credit times 70%, which is 0.35 per credit, no matter which package the fan bought. A fan who buys Popular pays 0.33 per credit, Power 0.30 and Elite 0.25. Gifting credits bought on those packages pays the creator more than the fan paid. On Elite, 200,000 credits cost 50,000 naira and pay a creator 70,000 naira, a loss of 20,000 before gateway fees. Only Starter and Standard leave the platform positive. Decision D1 (Section 11) resolves it: creators are paid 70% of what the fan actually paid per credit, so the gift table above is the most a creator earns, reached with credits bought on Starter.

| ID | Requirement | Phase | Pri |
| --- | --- | --- | --- |
| ERN-01 | Buy credits with a Flutterwave checkout (Paystack as fallback); credits are added only after a verified webhook | 3 | M |
| ERN-02 | Naira wallet with available balance, pending (escrow), lifetime earned and lifetime withdrawn | 3 | M |
| ERN-03 | Withdraw to a Nigerian bank account; minimum withdrawal set by an admin setting | 3 | M |
| ERN-04 | Every balance change is an immutable ledger entry; payment webhooks are idempotent; balances can be reconciled from the ledger | 3 | M |
| ERN-05 | Creators earn from gifts as naira at the agreed payout rate and see earnings per stream | 4 | M |
| ERN-06 | Identity check before a user's first withdrawal, whatever the amount, using BVN or NIN | 3 | M |
| ERN-07 | Brand deal marketplace: brands post deals, eligible streamers apply, brands accept or reject; platform keeps 15% | 5 | M |
| ERN-08 | Brand pays into escrow when a deal is accepted; release on delivery approval | 5 | M |
| ERN-09 | Media kit PDF generated from real stats on request | 5 | S |
| ERN-10 | Collaboration requests between creators: send, accept, decline | 5 | S |
| ERN-11 | Creator analytics: audience by region, earnings breakdown, top content | 5 | S |
| ERN-12 | Referral code per user; credit reward when a referred person converts | 2 | S |

**Notes.** ERN-06 and ERN-08 are not in v2.0. Withdrawals with no identity check and deals with no escrow are the two easiest ways to lose money or be defrauded, so both are added as requirements.

## 7. Cross-cutting requirements

These serve all three pillars.

| ID | Requirement | Phase | Pri |
| --- | --- | --- | --- |
| XCT-01 | Waitlist signup with user type, optional interest votes and a confirmation email; public real signup count. Already live. | 1 | M |
| XCT-02 | Register with email, password and a 6-digit email OTP valid for 10 minutes; login; logout; forgot password | 2 | M |
| XCT-03 | Google and Discord sign-in | 2 | M |
| XCT-04 | Session: 15-minute access token, 7-day refresh token in an HttpOnly cookie, silent refresh, server-side revocation on logout | 2 | M |
| XCT-05 | Role-based access control enforced on the server for every protected endpoint, not only in the UI | 2 | M |
| XCT-06 | Profile: handle, avatar, bio, region, main game, user type; unique handle | 2 | M |
| XCT-07 | Search across players, creators, tournaments and streams; the search boxes in the top bar and mobile header do real work | 2 | S |
| XCT-08 | Notifications in-app and by email for match results, disputes, payouts and go-live; real-time push over SignalR | 2 | M |
| XCT-09 | Community rooms with moderated chat grouped by game or interest | 4 | S |
| XCT-10 | Admin console: users, transactions, disputes, analytics, economy settings and feature flags; suspend, ban and change role | 3 | M |
| XCT-11 | Audit log of every admin and referee action that changes money, rank or account state | 3 | M |
| XCT-12 | User can export and delete their data; deletion is a soft delete that anonymises personal fields | 2 | M |
| XCT-13 | Every list endpoint is paginated; every response uses the standard envelope with `success`, `data`, `message` and `errors` | 1 | M |
| XCT-14 | Sample content stays visibly labelled Preview until its real endpoint ships, and is then removed rather than mixed with real data | 1 | M |

## 8. Non-functional requirements

Targets are proposed starting points. Those marked v2.0 come from the master plan; the rest are new and are adopted as written.

| ID | Area | Requirement |
| --- | --- | --- |
| NFR-01 | Performance | Core Web Vitals pass on mid-range Android over 4G: LCP under 2.5 s, CLS under 0.1, INP under 200 ms (v2.0 cited FID under 100 ms) |
| NFR-02 | Mobile first | Every page usable from 320 px wide with no horizontal scroll, 44 px touch targets, 16 px form inputs |
| NFR-03 | Low bandwidth | Poster-first video, 480p variant on small screens, slow connections or Save-Data, adaptive HLS for live streams, reduced-motion respected |
| NFR-04 | Money integrity | Ledger entries are append-only; wallet and credit changes run in database transactions; payment webhooks are signature-verified and idempotent |
| NFR-05 | Security | HTTPS everywhere; passwords hashed with a slow salted algorithm; secrets never in source control; per-IP and per-user rate limits; server-side authorisation on every endpoint; input validated on the server |
| NFR-06 | Privacy | Compliance with the Nigeria Data Protection Act 2023; explicit consent for marketing email; data minimisation; export and delete on request |
| NFR-07 | Availability | API health endpoint, uptime monitoring and alerts from Phase 2; target 99.5% monthly once real money moves (proposed) |
| NFR-08 | Backups | Automated daily database backups with a tested restore before any real payment is accepted. The current free hosting tier has none. |
| NFR-09 | Real time | Chat, gift and wallet events reach clients within 1 second under normal load; SignalR uses a Redis backplane when more than one server instance runs (v2.0) |
| NFR-10 | Scale | Designed for 10,000 registered users and 500 concurrent viewers per stream at the end of Phase 6 (v2.0 targets 10,000 users; concurrency proposed) |
| NFR-11 | Quality | Automated tests for validators, services and endpoints from Phase 2; no payment or ELO code merges without tests |
| NFR-12 | Observability | Structured logs, error tracking, and a correlation id on every request |
| NFR-13 | Accessibility | WCAG 2.1 AA target: keyboard navigation, focus management in modals, meaningful alt text, sufficient contrast |
| NFR-14 | Content integrity | Public launch uses owned or licensed media only; placeholder AI-generated clips are replaced first; no invented counters or achievements |
| NFR-15 | Deployability | Staging environment before Phase 3; a documented, repeatable deploy and rollback; database migrations are additive and backward compatible |

## 9. Phased delivery and acceptance

&#91;embedded content: delivery roadmap · 7 phases, 7 gates\]

Phase 0 is new: every page is designed and approved before the frontend is rebuilt, and it closes when every screen in the design brief is designed for mobile and desktop and approved by the owner. Phases 1 to 6 keep the v2.0 order, with no skipping ahead. Phase 1 is live and waiting on its signup gate. One person builds everything, so the week numbers show sequence, not a calendar; the owner sets dates after Phase 0. A phase closes only when every acceptance item below is true.

| Phase | Acceptance criteria |
| --- | --- |
| 1 | All public pages load. Waitlist submits and confirms. Confirmation email arrives within 30 seconds. Homepage shows the real count. Admin can list and remove signups. API serves HTTPS. 500+ signups. |
| 2 | Register, OTP verify and login work. Google and Discord sign-in work end to end. Dashboard shows real data. ELO updates after a match. Referral links reward credits on conversion. Automated tests exist for services and endpoints. 1,000+ accounts. |
| 3 | Entry fees paid through Flutterwave. Brackets generate automatically. Matching scores auto-confirm. Disputes reach a referee within the 2-hour SLA. Winners are paid minus the rake. Withdrawals reach a Nigerian bank account. Backups restored successfully in a test. 500,000 naira or more in prizes distributed. |
| 4 | A streamer goes live from OBS and viewers watch in the browser. Live chat works. All 8 gifts can be bought and sent with animations. Creators are credited correctly. Moderation tools work. VODs save automatically. Gift economy decision from Section 11 implemented. 1,000,000 naira or more in gifts sent. |
| 5 | Brand accounts verified by an admin. Brands post deals, streamers apply, brands accept; money moves through escrow and the platform keeps 15%. Media kit generates from real stats. 10 or more deals facilitated. |
| 6 | Installable PWA with push notifications. AI referee gives a recommendation that a human referee can accept or overrule. Core Web Vitals pass. Security audit shows no critical findings. 10,000 or more registered users and 5,000,000 naira or more in payouts processed. |

## 9A. AI agents and engagement (added 1 December 2026)

**Decision D10.** KultVibe adds four AI agents, each tied to a pillar and a phase. They are chosen for one of three jobs: bring users (auto-clipper), keep users (WhatsApp agent), or cut the owner's workload and sell to brands (referee assistant, campaign agent). Every agent has a human approval step wherever money, bans or public posting are involved.

| ID | Agent | What it does | Pillar | Phase | Human in the loop |
| --- | --- | --- | --- | --- | --- |
| AI-01 | Auto-clipper | Finds peak moments in streams and tournament VODs (chat spikes, gift bursts, kills, crowd audio), cuts 9:16 clips with captions in English or Pidgin, watermarks and links back | Stream | 4 | Creator approves before anything posts |
| AI-02 | Clip auto-post | Posts approved clips to the creator's connected TikTok, Instagram and X on a schedule the creator sets | Stream | 4 | Creator turns on per platform; one-tap undo |
| AI-03 | WhatsApp agent: alerts | Match reminders, check-in by reply, go-live alerts for followed creators, prize and payout notices | Cross-cutting | 2 | Opt-in only; STOP ends all messages |
| AI-04 | WhatsApp agent: actions | Register for a tournament, check wallet, start a withdrawal | Cross-cutting | 3 | PIN or app confirmation for every money action; never accepts a PIN in chat |
| AI-05 | Referee assistant | Reads both teams' evidence (OCR on scoreboards), compares with match data and each player's dispute history, drafts a ruling with the rule cited | Compete | 3 | Referee must approve, edit or reject; the agent never rules alone |
| AI-06 | Moderation assistant | Flags abuse, scams and spam in chat in English, Pidgin, Yoruba, Igbo and Hausa slang; hides obvious scam links instantly | Stream | 4 | Bans and time-outs need a human; hidden messages can be restored |
| AI-07 | Brand campaign agent | Turns a one-line brief into a deal: creator shortlist, brief, offers, tracking, delivery check against the VOD, final report | Earn | 5 | Brand approves the shortlist and every payout from escrow |
| AI-08 | AI usage and cost controls | Per-feature monthly budget, per-user limits, kill switch per agent in admin | Cross-cutting | 2 | Admin only |

**Backlog (built after Phase 6 if the four above earn their cost):** creator manager agent (stream timing, deal pricing, media kit refresh), AI coach (match review and rank-up plan, paid tier), AI caster for small tournaments, weekly recap reel.

**Engagement without gambling mechanics.** KultVibe handles real money, so retention comes from value and social pull, not compulsion. This also protects the platform from being classed as gambling (see D3).

| ID | Requirement | Phase |
| --- | --- | --- |
| ENG-01 | Seasons with a free reward track earned by playing, never by paying | 3 |
| ENG-02 | Squads and city rivalries: Lagos, Abuja, Port Harcourt, Ibadan leaderboards | 2 |
| ENG-03 | Streaks for playing matches and streaming, never for spending | 2 |
| ENG-04 | Spend limits: user-set daily and monthly caps on credits and entry fees; lowering applies at once, raising waits 24 hours | 3 |
| ENG-05 | Take a break: pause spending or the whole account for 1, 7 or 30 days | 3 |
| ENG-06 | No loot boxes, no paid random rewards, no countdown pressure on purchases | All |

**Cost rules.** Every AI call is logged with its cost in naira. Video analysis is the most expensive step, so AI-01 starts with streams above a viewer threshold set in admin. Each agent has a monthly budget; when it is reached the agent stops and the admin is alerted, nothing fails silently. Provider choice and per-call prices are confirmed at the start of each phase.

## 10. Out of scope and backlog

These are not built in Phases 1 to 6. Waitlist interest votes decide which comes first afterwards.

| Item | Why it is parked | Revisit when |
| --- | --- | --- |
| Music, Tech and Lifestyle as product pillars | Six verticals split a small team across too many audiences; the three pillars serve all of them as stream categories | After Phase 5, using interest-vote counts |
| CTF challenges, hackathons and the Tech rank ladder (v2.0 Phase 6) | A separate product with its own engine, content and moderation | After Phase 6 |
| Native iOS and Android apps | A PWA covers install, push and offline skeletons at far lower cost | After 10,000 users |
| Payments and payouts outside Nigeria | Naira only at launch; regions such as Accra and Nairobi appear as profile locations, not payment markets | After Phase 5 |
| Prize or betting mechanics outside entry-fee tournaments | Legal exposure not yet assessed | Only after legal advice |
| Changing existing routes or the sidebar navigation | Owner has stated the current routes are right | Not planned |

## 11. Risks, assumptions and decisions needed

**Decisions made by the owner**

| ID | Decision | Ruling | Effect |
| --- | --- | --- | --- |
| D1 | Gift payout vs credit price | Creators earn 70% of what the fan actually paid per credit. Each credit wallet tracks the naira paid for its credits, and a gift spends credits at that average cost. Promotional credits (rewards, referrals) count at 0.25 naira per credit, paid by the platform. | The platform never pays out more than it took in. Gift income shown to creators is a range, with the Starter figures as the maximum. |
| D2 | ELO tier thresholds | Gravel 0 to 1099, CopperShield 1100, IronFang 1250, Savanna 1400, Lion 1550, Obsidian 1750, DiamondFang 1950, ArenaKing 2100 and above. Stored in a table so ranges change without a release. | Phase 2 |
| D3 | Legal review | Owner decision (30 Nov 2026): legal review is not a gate. Paid-entry tournaments, prize payouts, brand escrow and withdrawals ship on the phase schedule. A Nigerian lawyer's written advice is obtained in parallel, and the required state gaming licence (Lagos first) is obtained once the build is done; any findings are applied as soon as they arrive. Accepted risk: paid skill contests with prize pools may be treated as gaming under federal or state law. | No gate. Phase 3 money features are built and rolled out on schedule; licence and legal advice follow the build |
| D4 | Definition of the rake | 10% of gross entry fees; the prize pool is the other 90%. Sponsor-funded prize money carries no rake. | Phase 3 |
| D5 | Public `/brands` page | Yes, one page that explains deals and opens brand signup. | Designed in Phase 0, built in Phase 5 |
| D6 | Identity check | A BVN or NIN check before every user's first withdrawal, whatever the amount, through a licensed provider chosen at Phase 3 on cost. | Phase 3 |
| D7 | Hosting | Stay on the current plan through Phase 2. Before any real payment, move to a paid plan with daily backups and add a staging site. Run a one-day WebSocket and Redis test before Phase 4 planning; if it fails, move the API to a host that supports them. | Before Phase 3 and before Phase 4 |
| D8 | Ownership | Adedeji Ifedayo Michael owns KultVibe alone and builds the backend, frontend and UI/UX. David is no longer part of the project. | Week numbers show order, not a calendar; the phase gates and the backlog protect scope. |
| D9 | Design before rebuild | Every page is designed and approved before the frontend is rebuilt. Existing routes stay. | New Phase 0 in Section 9 |

**Risks**

| Risk | Effect | Mitigation |
| --- | --- | --- |
| One person building backend, frontend and design | The 24-week plan assumed two builders in parallel; with one, it will not hold | Treat week numbers as sequence, not calendar; re-plan after Phase 2 |
| Money bugs (double credit, lost payout) | Direct financial loss and loss of trust | Append-only ledger, idempotent webhooks, tests required before payment code merges |
| Empty platform at launch | Streams and tournaments with no one in them look dead | Seed with real organisers and creators from the waitlist before opening accounts |
| Placeholder media and third-party assets | Rights claims at public launch | Replace with owned or licensed media first (NFR-14) |
| Streaming cost and quality | Live video is the largest variable cost | Confirm Mux pricing against projected hours before Phase 4 |
| TLS certificate renewal | Expires 2027-02-04; the waitlist breaks if renewal fails | Check late January 2027 |
| Single environment, no automated tests | Any change risks production | Staging and tests before Phase 3 (NFR-11, NFR-15) |

**Assumptions.** Nigeria first, naira only. Flutterwave, Paystack and Mux approve the business. The owner is the only builder and decision maker. This SRS covers product and engineering; legal, tax and company registration items are outside it.

## 12. Live streaming changes and founding members (added 3 December 2026)

Owner decisions D11 to D13 change how people go live, add guests on screen, and reward the first users. They take effect in Phase 4, except D13, which starts in Phase 2.

| ID | Decision | Ruling | Phase |
| --- | --- | --- | --- |
| D11 | Go live from KultVibe | Streamers go live directly on kultvibe.com, with no third-party app: phone or PC camera, PC screen share with camera, and a Console mode (phone camera pointed at the TV, steadied, mic boosted). OBS stays as an advanced option. Phone game-screen streaming needs a native KultVibe app; it is deferred until KultVibe shows traction. | 4 (native app: backlog) |
| D12 | Co-host and guests on live | Viewers request to join; the host approves. Up to 4 people on screen (host plus 3). The host can mute, turn off a guest's camera, remove or block. Guests receive gifts sent to them at the same 70/30 split. Guest battles: host vs guest, or team vs team. Everyone else watches, chats and gifts. | 4 |
| D13 | Founding members | Everyone on the waitlist and the first 1,000 verified accounts [CONFIRM number] become Founding Members: a permanent Founding badge, verified status once email and phone are confirmed, and early monetisation with lower creator thresholds (100 followers, 3 streams, no 30-day wait [CONFIRM]). Identity checks before the first withdrawal (D6) still apply. Only verified accounts can join a live as a guest. | Badge in 2; monetisation in 4 |

| ID | Requirement | Phase | Pri |
| --- | --- | --- | --- |
| STR-16 | Go Live sheet: choose Camera, Screen (PC), Console mode or OBS; preview, title, category; go live in one tap | 4 | M |
| STR-17 | Request to join, host approval queue, guest tiles in 2, 3 and 4 person layouts, host controls (mute, camera off, remove, block) | 4 | M |
| STR-18 | Guest battles: host vs guest or team vs team, 60 seconds, gift race bar | 4 | S |
| STR-19 | Data and battery: phone hosts default to 480p to 720p; viewers get automatic data saver and an audio-only mode; guests can join voice-only; low-battery warning under 20% | 4 | M |
| AI-09 | Live video moderation: sampled frames from every on-screen tile are checked for nudity, violence and likely minors; risky tiles are blurred and flagged at once; bans and takedowns need a human | 4 | M |
| AI-10 | Off-platform payment and fraud detection: chat, titles and on-screen text are scanned for bank account numbers, phone numbers, payment handles and external payment links; messages are hidden with a warning, repeat offenders flagged. Gift laundering (alt accounts gifting each other, unusual velocity) is flagged for review. The Terms forbid taking payment outside KultVibe. | 4 | M |
| ENG-07 | Founding Member badge on profile, chat and live tiles; founding welcome on first login | 2 | M |

**Why guests need verified accounts.** Live video from strangers is the hardest content to moderate. Verification ties each guest to a real email and phone, and the Founding Member offer turns that requirement into a reward for early users rather than a barrier.

**Native mobile app.** Moved forward from the general backlog but still parked: it is built when KultVibe shows real traction, starting with Android, mainly for phone game-screen streaming and push notifications.
