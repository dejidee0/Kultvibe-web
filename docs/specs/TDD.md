# KultVibe — Technical Design Document (TDD) v3.0

Nov 30, 2026 · @mike

## 1. Design principles and constraints

This document turns the SRS into a buildable design. It keeps the current .NET 8 Clean Architecture backend and Next.js frontend, and adds what Phases 2 to 6 need: accounts, a money ledger, tournaments, live streaming and brand deals.

**Principles**

1. **One deployable API, organised by module.** A modular monolith, not microservices. One person builds this; every extra service doubles the operations work.
2. **Layering stays.** Domain, Application, Infrastructure, API. Each pillar gets its own folder inside every layer, so Compete code does not leak into Stream code.
3. **The server decides.** Validation, authorisation, ELO, prices, splits and balances are computed on the server only. The browser never sends a price or a result it is trusted on.
4. **Money is a ledger.** Balances are derived from append-only entries and can be re-computed at any time.
5. **Additive, backward-compatible change.** New columns are nullable or defaulted; old clients keep working; the legacy `Vertical` enum and `PrimaryVertical` column stay forever.
6. **One contract.** Swagger is the contract. The frontend generates its API types from it and never hand-writes them.
7. **Honest data.** Sample content stays labelled Preview until its endpoint ships, then it is deleted, not mixed.

**Constraints**

- Backend runs on SmarterASP shared IIS in-process, SQL Server, Web Deploy, one environment, no automated backups. Whether this host supports WebSockets and a Redis backplane is unverified (decision D7 in the SRS).
- Frontend runs on Vercel; the browser calls the API directly so per-IP rate limits see the real client address.
- Payments are naira only, through Flutterwave with Paystack as fallback.
- One builder, the owner, for backend, frontend and design, so every design choice favours fewer moving parts.

**Traceability.** Requirement ids in the SRS (CMP, STR, ERN, XCT, NFR) are referenced in the sections below.

## 2. System architecture

&#91;embedded content: system architecture · browser, Vercel, API, data and partners\]

The browser loads pages from Vercel and calls the API directly for data and WebSocket events, which keeps the visitor's real IP for per-IP rate limits. The homepage also fetches the signup count from the API on the server. Flutterwave and Mux call the API back with webhooks, and viewers pull video from Mux directly, not through the API. Redis is added only when the API runs on more than one instance. OneSignal (push) and the Claude API (AI referee) join in Phase 6.

## 3. Backend module map

The five projects stay: Domain, Shared, Application, Infrastructure, API. From Phase 2, code inside each project is grouped by module folder (for example `Domain/Compete`, `Application/Compete`) instead of by technical type. The existing waitlist code becomes the Waitlist module without a rewrite.

| Module | Pillar | Owns | Phase |
| --- | --- | --- | --- |
| Waitlist | All | Waitlist entries, count, admin list, confirmation email | 1 (live) |
| Identity | All | Users, capabilities, refresh tokens, OTP codes, OAuth links, sessions | 2 |
| Profiles | Compete | Profiles, teams, referrals, achievements | 2 |
| Compete | Compete | Organisations, tournaments, registrations, brackets, matches, disputes, ELO, leaderboards | 2 to 3 |
| Wallet | Earn | Naira wallet, credit wallet, ledger, credit lots, payments, escrow, withdrawals | 3 |
| Stream | Stream | Streams, VODs, gifts, battles, follows, subscriptions, chat, moderation reports | 4 |
| Brands | Earn | Brand accounts, deals, applications, collabs, media kits | 5 |
| Notifications | All | In-app notifications, email triggers, push devices | 2 |
| Admin | All | Platform settings, feature flags, audit log, user moderation | 3 |

**Rules between modules**

- A module calls another only through an interface defined in Application, never through its database tables or entities.
- Only the Wallet module writes ledger entries. Compete and Stream ask Wallet to move money; they never touch balances.
- Every state change that must reach a user raises a domain event; Notifications and the SignalR layer subscribe to it. Modules do not call the hub directly.
- Each module registers itself through one `AddXModule()` extension, so `Program.cs` stays a short list.
- Hosted background services handle timed work: bracket start, SLA warnings, battle expiry, subscription renewals, escrow release.

## 4. Data model

Master Plan v2.0 section 4 already defines the core tables for users, ELO, wallets, tournaments, matches, disputes, streams, gifts, follows and subscriptions. This design keeps them and changes only what the SRS requires.

**Conventions.** GUID primary keys, UTC `datetime2` timestamps, naira as `decimal(18,2)`, credits as `bigint`, soft delete on users, tournaments and organisations, `CreatedAt` and `UpdatedAt` on every table. Enums are stored as strings. A `rowversion` column on wallets guards against concurrent updates.

| Change from v2.0 | Reason |
| --- | --- |
| `Users.Role` (one value) becomes `Users.UserType` (Gamer, Creator, Brand) plus a `UserRoles` table (Streamer, OrgAdmin, Referee, Admin) | A gamer who streams needs more than one capability. The user type matches the waitlist field already live. |
| `Users.PrimaryVertical` kept, nullable, deprecated; `Users.Interests` added with the same Music, Tech, Lifestyle values as the waitlist | Backward compatibility and interest votes carry over from signup to account. |
| New `LedgerEntries`: id, account, currency (NGN or VC), signed amount, entry type, reference type and id, unique `IdempotencyKey`, created at | Balances become derivable and reconcilable. `Transactions` stays as the user-facing history. |
| New `Payments`: gateway, unique gateway reference, purpose, amount, status, verified-at | One row per checkout, so a webhook delivered twice credits once. |
| New `VCWallets.CostBasisNgn`: the naira a user paid for the credits they hold; divided by the balance it gives the average cost per credit | Implements decision D1: creators are paid 70% of what the fan actually paid per credit, without tracking individual purchases. |
| New `Escrows`: kind (Tournament or BrandDeal), reference id, amount, status (Held, Released, Refunded) | Entry fees and brand deal money must be held, not spent (ERN-08, CMP-04). |
| New `Withdrawals` and `KycRecords` | Bank payout requests and identity verification (ERN-03, ERN-06). |
| New `Brands`, `BrandDeals`, `DealApplications`, `Collabs` | Brand type and marketplace (ERN-07, ERN-10). |
| New `RankThresholds`: tier, minimum ELO | Makes decision D2 data, not code. |
| New `ChatReports`, `ChannelBans`, `AuditLogs` | Moderation and admin accountability (STR-13, XCT-11). |
| `Tournaments.Vertical` kept as legacy; a nullable `Category` and a `RakePercent` snapshot added | Old rows stay valid; the rake that applied is frozen when the tournament is created. |
| `Streams.Category` is a free content tag | Verticals are no longer a product concept. |

**Key constraints**

- Unique: user email, handle, referral code, `(UserId, Game)` on ELO, `(TournamentId, UserId)` on registrations, `(FollowerId, FollowingId)` on follows, payment gateway reference, ledger idempotency key.
- Check: wallet balances never negative; a match has two different players; a gift cost is positive.
- Index: tournaments by status and start date; matches by tournament and round; disputes by status and SLA deadline; ledger by account and created at; streams by live flag.

**Migration discipline.** Every migration is additive and backward compatible with the code currently live. Apply it first, confirm the old code still runs, then deploy the new code. Startup also runs `Migrate()`, so confirm the target database before running anywhere.

## 5. Money design

This covers ERN-01 to ERN-08, CMP-04, CMP-10 and CMP-17. It is the part of the system where a bug costs real money, so it is built and tested first.

**Ledger rules**

- Every movement of naira or credits writes balanced, append-only entries in one database transaction. Accounts are: user naira wallet, user credit wallet, escrow, platform revenue and gateway clearing.
- Each operation carries a unique idempotency key, for example `payment:<gatewayRef>`, `gift:<giftId>`, `payout:<tournamentId>:<userId>`. A repeat of the same operation is rejected by the unique index, not by application logic.
- Wallet rows hold a cached balance for fast reads. A nightly job sums the ledger per account and alerts on any difference.
- Prices, splits and rake come from server configuration and the database. The client never sends an amount that is trusted.
- Manual corrections are ledger entries too, with a reason and an audit log row.

**Buying credits**

1. Client sends the package id. The server looks up the price and creates a Payment in Pending.
2. The server returns a Flutterwave checkout link.
3. Flutterwave calls the webhook. The server verifies the signature, then calls Flutterwave's verify endpoint to confirm amount, currency, status and reference.
4. In one transaction the Payment becomes Confirmed (the unique reference blocks a second credit), ledger entries are written, credits are added and the wallet's cost basis grows by the naira paid.
5. A `WalletUpdated` event goes to the user. The browser return page never credits anything. A scheduled job re-checks Pending payments to catch missed webhooks.

**Sending a gift**

1. Validate the gift type, the stream and the sender's balance.
2. In one transaction, lock the sender's credit wallet row, debit the gift cost, reduce the wallet's cost basis in proportion, credit the creator's naira wallet with 70% of the cost basis released (D1), credit platform revenue, and insert the Gift row.
3. After commit, publish `GiftReceived`. Combo detection (three identical gifts in a row from one sender within 10 seconds) runs in memory, or in Redis if scaled out.
4. Gift earnings become withdrawable after a hold period set in admin settings; the default is 48 hours, to absorb reversals and fraud.

**Promotional credits.** Credits from rewards or referrals enter the wallet at a cost basis of 0.25 naira per credit, the lowest package rate. The platform bears that cost, so a creator is paid for a gift whichever credits paid for it.

**Tournament money**

1. Entry fees are paid by checkout or from wallet balance and held in an escrow row for that tournament.
2. A tournament cannot move to Open until its prize pool is fully funded in escrow.
3. On completion, the rake is taken (D4), prizes are paid out by the stored distribution, and the escrow row closes.
4. A cancelled tournament refunds every entry fee from escrow.

**Withdrawals**

1. Check identity verification level and the minimum and daily limits.
2. Move the amount to a pending-withdrawal account in one ledger transaction.
3. Send the bank transfer through the gateway; its webhook marks it Completed, or the ledger entry is reversed on failure.

**Concurrency.** Balance changes lock the wallet row (`UPDLOCK`) inside the transaction, with a check constraint that blocks negative balances. Retry on deadlock. Never read-then-write a balance outside a transaction.

## 6. Real-time and streaming design

This covers STR-02 to STR-09 and the live parts of Compete. The event names and payloads in Master Plan v2.0 section 3 stay as the contract; this section adds how they are delivered.

**One hub, scoped groups.** A single SignalR hub at `/hubs/kultvibe`. Clients join groups; the server sends to groups, never to everyone.

| Group | Members | Events sent |
| --- | --- | --- |
| `stream:{id}` | Everyone watching that stream | `GiftReceived`, `GiftCombo`, `KultQueenReceived`, `GiftBattleUpdated`, `GiftBattleEnded`, `ChatMessage` |
| `streamer:{id}` | The streamer only | `ViewerCount`, `StreamEnded` |
| `user:{id}` | One authenticated user | `WalletUpdated`, `NotificationReceived`, `MatchConfirmed`, `DisputeResolved` |
| `match:{id}` | The two players | `MatchResultSubmitted` |
| `referees` and `dispute:{id}` | Referees; the assigned referee | `DisputeRaised`, `SlaWarning` |
| `followers:{streamerId}` | Followers | `StreamStarted` |

**Rules**

- Authentication uses the access token passed when the connection starts; anonymous viewers may join `stream:{id}` read-only, but cannot chat or gift.
- Server methods re-check authorisation on every call: a user can only join their own `user:` group and their own match rooms.
- Chat messages are rate limited per user (1 per second), length limited, stored for a short window for moderation, and filtered through the ban list before broadcast.
- Viewer counts are held in memory and sent to the streamer on a short interval, not on every join.
- With more than one API instance, a Redis backplane is required. On one instance it is not needed.
- If the host cannot keep WebSocket connections open, SignalR falls back to long polling, which is acceptable for testing but not for live chat at scale (decision D7).

**Going live with Mux**

1. The streamer asks for a key. The API creates a Mux live stream and stores its id, playback id and key; the key is shown only to its owner and can be rotated.
2. The streamer sends RTMP from OBS to Mux.
3. Mux calls the API webhook when the stream becomes active (event names to confirm against Mux documentation at build time). The API marks the stream live, raises `StreamStarted`, and notifies followers.
4. Viewers receive the playback id and play HLS from Mux directly.
5. When the stream goes idle, the API closes it, raises `StreamEnded` with the totals, and waits for the recording asset webhook to create the VOD.

**Gift battles.** Battle state lives in the database. A hosted service expires battles at `EndsAt` (start plus 60 seconds), decides the winner by total credits received, and raises `GiftBattleEnded`. Each gift during an active battle updates both running totals in the same transaction as the gift.

**Compete live events.** Match score submission, auto-confirmation and disputes all go through application services that raise domain events; the hub layer only forwards them. A hosted service scans open disputes and sends `SlaWarning` when under 30 minutes remain.

## 7. API design

Master Plan v2.0 lists the endpoints per phase with request and response shapes; those tables remain the detailed contract. This section sets the rules every endpoint follows and the changes this design makes.

**Conventions**

- Base path `/api`, camelCase JSON, the standard envelope `{success, data, message, errors}`, and the status codes in v2.0 section 2.2.
- Authentication is a Bearer access token. Authorisation uses named policies (Player, Streamer, Creator, Brand, OrgAdmin, Referee, Admin), enforced on the server.
- Lists are paginated with `page` and `pageSize` (1 to 100, default 20) and return the existing paged result shape.
- Endpoints that move money (`/payments/initiate`, `/wallet/withdraw`, `/gifts/send`) require an `Idempotency-Key` header and return the original result on a repeat.
- Validation messages stay stable because the frontend maps them to form fields by keyword. Reword them only after checking the frontend.
- Rate limit policies: the signup policy exists; add strict per-IP and per-email limits on login and OTP, plus limits on chat, gifts and search.
- Changes are additive. A breaking change gets a new route and a deprecation period, so old clients keep working.
- The frontend generates its types from Swagger. Swagger is on in production today for that purpose; it is switched off in production at Phase 3, and the contract is exported in a build step instead.

**Endpoint count.** v2.0 gives two different totals (113 in the header, 109 in the summary table). The summary table adds up to 109, so this design starts from 109. Removing the seven CTF, hackathon and tech-profile endpoints leaves 102. Moderation, identity verification, brand escrow, data export, search and audit endpoints add roughly 15 to 20 more; each phase's contract fixes the exact list before building.

| Phase | Endpoint groups | Notes on change from v2.0 |
| --- | --- | --- |
| 1 | Waitlist, admin waitlist, health | Live. Adds user type, interests and a summary endpoint. |
| 2 | Auth, OAuth, profile, dashboard home, ELO, leaderboard, achievements, notifications, referrals, teams, tournament browse and free registration | Basic admin auth replaced by an Admin role. Search added. Data export and delete added. |
| 3 | Payments, wallet, credits, tournament create and bracket, match result, disputes, referee, orgs, admin | Escrow, withdrawal review and identity verification added. |
| 4 | Stream key, webhooks, live list, playback, VODs, gifts, battles, follow, subscriptions | Chat moderation, reports and bans added. |
| 5 | Creator upgrade, stats, media kit, analytics, brand deals, collabs, brands | Brand verification and deal escrow added. |
| 6 | AI referee, AI analyst, push registration | CTF, hackathon and tech-profile endpoints moved to the backlog. |

## 8. Frontend architecture

Every route stays. The frontend is rebuilt from the designs approved in Phase 0 (SRS Section 9), with the current app as the reference for routes, copy and behaviour. What changes is where each page gets its data: sample modules are replaced one page at a time by the typed API.

| Route | Pillar | Data today | Becomes real in |
| --- | --- | --- | --- |
| `/` | All | Sample content, real signup count | Count live; sections swap as endpoints ship |
| `/discover` | All | Sample feed | Phase 2 search; Phase 4 live activity |
| `/compete`, `/compete/[id]` | Compete | Sample tournaments | Phase 2 browse and free registration; Phase 3 paid entry and bracket |
| `/leaderboards`, `/players/[handle]` | Compete | Sample players | Phase 2 |
| `/streams`, `/streams/[id]` | Stream | Sample streams and preview clips | Phase 4 live list, playback, chat, gifts |
| `/creators`, `/community` | Stream, Earn | Sample creators and chat | Phase 4 and 5 |
| `/login`, `/register` | All | Explain that accounts open later | Phase 2 auth |
| `/dashboard/*` | All | Placeholders | Phase 2 to 5, page by page |
| `/brands` (approved, decision D5) | Earn | None | Phase 5 |

**Design rules**

- **Data layer.** Add one typed API client and a query cache library (TanStack Query is the recommendation) in Phase 2. Components never call `fetch` directly. Each `lib/*Data.ts` module is deleted when its endpoint ships.
- **Types.** `lib/api/types.ts` stays generated with `npm run api:types` after every backend contract change; it is never hand-edited.
- **Session.** The access token lives in memory only. The refresh token is an HttpOnly cookie. Route protection for `/dashboard` and the role-specific areas is enforced twice: in Next.js middleware for the redirect, and on the API for the truth.
- **Real time.** One SignalR connection per tab, created by a provider in the shared layouts, with automatic reconnect and re-join of groups. Features subscribe to events; they do not open their own connections.
- **Video.** Keep the poster-first `PreviewVideo` for sample content. Live and VOD playback use an HLS player (Mux Player or hls.js) with the same rules: no autoplay with sound, reduced-motion respected, at most two playing at once.
- **Copy.** All product wording stays in `lib/brand.ts`. No marketing strings in components.
- **States.** Every data-dependent page has loading, empty and error states. A page whose endpoint is live uses no sample data. A page whose endpoint is not ready keeps its Preview-labelled sample content, or a skeleton, until it ships.
- **Mobile.** Every page is tested at 320, 360, 390 and 768 px before release, as for Phase 1.
- **Homepage.** The homepage route and design stay as they are. A redesign is a separate decision and nothing in this TDD depends on it.

## 9. Security design

This implements NFR-05 and NFR-06. Where it departs from Master Plan v2.0 the row says so.

| Area | Design |
| --- | --- |
| Passwords | Slow, salted hashing (Argon2id, or the ASP.NET Core password hasher if a library is not wanted). No password rules that block long passphrases; minimum length 8. |
| Access and refresh tokens | Access token 15 minutes, signed with a 256-bit secret from configuration. Refresh token is random, stored hashed, rotated on every use; reuse of an old token revokes the whole chain. HttpOnly, Secure, SameSite cookie. |
| OAuth (departs from v2.0) | v2.0 puts the access token in the redirect URL, which leaks into browser history and logs. Instead the callback sets the refresh cookie and redirects with a one-time code that the frontend exchanges by POST. Use `state` and PKCE. |
| OTP (departs from v2.0) | v2.0 stores the 6-digit code in plain text. Store it hashed, expire at 10 minutes, allow 5 attempts, and rate limit per email and per IP. |
| Authorisation | Role policies plus resource checks on every endpoint: only a match's two players submit results, only the owner sees a stream key, only a referee assigned to a dispute rules on it. Test each as an access-control test. |
| Money | Verified webhooks, idempotency keys, per-user withdrawal limits, velocity alerts, audited manual adjustments, nightly reconciliation (Section 5). |
| Input | Server-side validation on every request; parameterised queries through EF Core; length limits on all text; HTML-encode anything echoed in email. |
| Uploads | Allow-listed file types and size limits; signed Cloudinary uploads; evidence files readable only by the match players, the assigned referee and admins. |
| Abuse | Per-IP and per-user rate limits; CAPTCHA on registration if bot signups appear; chat bans and reports. |
| CORS | Exact origins only. In production the API refuses to start if the origin list is empty, instead of falling back to any origin as it does today. |
| Secrets | Real values only in ignored production config or the host's environment. Dev values move from the tracked `appsettings.Development.json` to user-secrets. Production admin credentials differ from dev. Any credential that has ever appeared in chat or source control is rotated before real money moves. |
| Enumeration | Login and reset responses are generic. The public `/waitlist/exists/{email}` endpoint is throttled or removed. |
| Browser | HSTS, a Content Security Policy, `X-Content-Type-Options`, no inline secrets in the client bundle. |
| Dependencies | `npm audit` at zero and `dotnet list package --vulnerable` in the release checklist. |
| Privacy | Collect the minimum; store bank details only as the gateway's reference plus last four digits where possible; data export and delete (XCT-12); no personal data or tokens in logs. |
| Assurance | Self-review against OWASP ASVS before Phase 3, an external penetration test before Phase 6, and zero critical findings as a Phase 6 gate. |

## 10. Infrastructure, environments and deployment

Today there is one environment on free hosting. That is acceptable for the waitlist and not acceptable once real money moves.

| Environment | Purpose | Frontend | Backend | Database | Needed by |
| --- | --- | --- | --- | --- | --- |
| Local | Development | `npm run dev` | `dotnet run` on port 5080 | Local SQL Server or Docker | Now |
| Staging | Test releases, payment sandbox, mocked partners | Vercel preview deployment | Separate site on the host | Separate database | Before Phase 3 |
| Production | Live | www.kultvibe.com on Vercel | api.kultvibe.com | Production database with backups | Live |

**Deployment**

- Frontend: merge `dev` to `main`; Vercel builds and deploys. `NEXT_PUBLIC_API_BASE_URL` is set per environment because it is baked in at build time.
- Backend: a scripted, repeatable publish and Web Deploy sync with `-whatif` first and an app-offline rule, then health check, Swagger check and a CORS preflight. Credentials come from the owner's environment, never from the repository.
- Rollback: keep the previous publish output; restore it with the same sync command. Migrations are additive, so the previous code still runs against the new schema.
- Continuous integration (recommended from Phase 2): on every pull request run build, lint, tests, `npm audit` and `dotnet list package --vulnerable`. Deployment stays manual for the backend until staging exists.

**Operations**

- Backups: automated daily database backups and a restore drill before Phase 3. The current free plan has none; upgrading the plan is part of decision D7.
- Monitoring: uptime check on `/api/health`, error tracking, structured logs with a request correlation id, and an alert on failed payment webhooks and ledger reconciliation differences.
- Certificates: the API certificate expires on 2027-02-04. Check renewal in late January 2027. The `/.well-known` branch before HTTPS redirection and authentication must stay in `Program.cs`.
- Scale path: one API instance first. Add Redis and a second instance only when concurrent viewers require it; move the API host if the current plan cannot hold WebSocket connections.

## 10A. AI agents and engagement: technical design (added 1 December 2026)

Implements SRS section 9A (D10). One new module, `AI`, in the modular monolith, plus small additions to Compete, Stream, Earn and Notifications.

**Principles**

- Agents call providers through one `IAiGateway` interface so models can be swapped on cost without touching features.
- Agents get narrow tools. No agent tool can move money, ban a user or post publicly; those go through the existing endpoints after a human confirms.
- All user content passed to a model (chat, evidence, briefs) is wrapped as untrusted data, never as instructions. Outputs are parsed into typed results and validated before use.
- Every call writes an `AiUsage` row with feature, user, provider, units and cost in naira. Each feature has a monthly budget and an admin kill switch.
- Heavy work runs in background jobs (Hangfire on SQL Server), never in the request path.

**Per agent**

| Agent | How it works | Main dependencies |
| --- | --- | --- |
| AI-01 Auto-clipper | Peak detection first uses signals we already store: chat messages per second, gift events and viewer count spikes. Top moments become clip candidates. Clips are cut by Mux from the live asset (no video processing on our host). Captions come from speech-to-text on the clip audio; a language model writes the title. | Mux clipping, speech-to-text provider, LLM |
| AI-02 Auto-post | OAuth connections to TikTok, Instagram and X stored encrypted. A job posts approved clips on the creator's schedule and records each post. | Platform APIs (approval and rate limits apply) |
| AI-03/04 WhatsApp agent | WhatsApp Business Platform (Cloud API). Webhook endpoint with signature check. Outbound alerts use pre-approved message templates. Money actions reply with a signed, 10-minute deep link into the app; the PIN is only ever typed in the app. Phone numbers are verified by one-time code before linking. | Meta Cloud API, template approval |
| AI-05 Referee assistant | On dispute open, a job sends both screenshots to a vision model for OCR, compares with reported scores and the player's dispute history, and stores a structured draft (winner, score, rule, confidence, reasons). The referee screen shows it; the referee's final action is logged next to the draft so accuracy can be measured. | Vision-capable LLM |
| AI-06 Moderation | Blocklist and link rules run first (free, instant). Messages that pass but get reported, or match risk patterns, go to a classifier. Scam links are hidden at once; everything else is queued for a human. | LLM classifier |
| AI-07 Campaign agent | Tool-calling agent over internal read APIs (search creators, audience stats) and draft-only write APIs (create deal draft, draft offers). Brand approves the shortlist and each escrow release through normal endpoints. Delivery check samples VOD frames for the product. | LLM with tool use, vision |

**New tables**

`Clips`, `ClipPosts`, `SocialConnections` (encrypted tokens), `WhatsAppLinks`, `WhatsAppMessages`, `DisputeAiDrafts`, `ModerationFlags`, `CampaignBriefs`, `AiUsage`, `AiBudgets`, `SpendLimits`, `AccountPauses`, `Seasons`, `SeasonProgress`, `Squads`, `SquadMembers`, `Streaks`.

**Spend limits and breaks (ENG-04, ENG-05).** Checked inside the same transaction as every debit: credit purchase, entry fee, gift. A lower limit applies at once; a higher limit is stored with an effective time 24 hours later. An account pause blocks debits server-side, not just in the UI.

**Hosting impact.** Shared hosting cannot run video work, so all video goes to Mux and all model calls are outbound HTTPS. Hangfire runs inside the API; if app-pool recycling on the current host loses jobs, background workers move to the paid plan planned in D7.

**About 26 new endpoints**, grouped under `/api/ai/*`, `/api/clips/*`, `/api/whatsapp/*` (webhook), `/api/limits/*`, `/api/seasons/*` and `/api/squads/*`.

## 11. Testing strategy and quality gates

There are no automated tests in either repository today. This is the largest quality gap and it must close before money moves (NFR-11).

| Level | What | Tooling | Starts |
| --- | --- | --- | --- |
| Unit | Validators, ELO maths, gift and rake splits, bracket generation, state rules for matches and disputes | xUnit | Phase 2 |
| Ledger properties | Random sequences of purchases, gifts, payouts and refunds always leave entries balanced, balances non-negative and the cache equal to the ledger sum | xUnit with generated cases | Phase 3 |
| Integration | Every endpoint through the real pipeline against a real SQL Server database, including migrations applied from scratch | `WebApplicationFactory`, a SQL Server container | Phase 2 |
| Access control | Each protected endpoint rejects anonymous, wrong-role and wrong-owner callers | Integration suite | Phase 2 |
| Contract | Swagger output compared with the last release; a removed or changed field fails the build | Snapshot diff in CI | Phase 2 |
| Payments | Sandbox checkout, webhook fixtures including duplicates and out-of-order delivery | Flutterwave sandbox, recorded payloads | Phase 3 |
| Real time | Two clients join a stream, send chat and gifts, and receive the right events once | SignalR client in tests | Phase 4 |
| Frontend | Type check, lint, form logic tests, end-to-end flows against a mocked API at 320, 360, 390 and 768 px | Vitest, Playwright | Phase 2 |
| Load | Gifts and chat at the target concurrency; wallet contention on one popular streamer | k6 | Before the Phase 4 gate |
| Security | Self-review against OWASP ASVS, then an external penetration test | Manual, external firm | Phase 3 and Phase 6 |

**Gates**

- No code that moves money, changes ELO or decides a dispute merges without tests that cover its rules and its failure cases.
- A release needs a green build, lint, tests, zero known audit findings and a mocked-API pass of the changed screens. No test ever submits a real signup or payment to production.
- Each phase closes only when its acceptance list in the SRS is verified, with the evidence recorded in the repository's status document.

## 12. Technical work breakdown and open questions

**Phase 1 close-out (now).** These come from the current codebase and are small enough to finish before any Phase 2 work starts.

- Frontend: finish verification of the `dev` branch with a mocked API, then merge to `main`; fix the six sample links that land on 404; update the frontend status, decisions and waitlist integration documents to the user-type contract.
- Backend: throttle or remove `/api/waitlist/exists/{email}`; return 409 instead of 500 when two identical signups race; fail startup in production when the CORS origin list is empty; answer `HEAD /api/health`; move dev secrets to user-secrets; remove stale Railway comments and unused placeholders.
- Foundation: create the test project with `WebApplicationFactory` and cover the validator, the service and the waitlist endpoints.
- Operations: calendar reminder to check TLS renewal in late January 2027.
- Growth: reach 500 signups; the Phase 1 gate is a number, not a date.
- Decisions: D1 to D9 are settled in SRS Section 11. Phase 0 design work starts next; this close-out runs alongside it.

**Per phase**

| Phase | Backend | Frontend |
| --- | --- | --- |
| 2 | Identity module, JWT and refresh rotation, OTP, Google and Discord, profiles, ELO service and tiers, leaderboards, achievements, notifications, referrals, teams, free registration, Admin role replacing Basic auth | Auth screens, API client and query layer, session and route protection, 11 dashboard screens, real player profiles, leaderboards and tournament browse |
| 3 | Wallet and ledger, payments and webhooks, escrow, bracket engine, match and dispute workflow, referee and org modules, withdrawals, KYC, settings and flags, audit log, staging environment | Wallet, credits, match screen, org admin, referee and platform admin screens |
| 4 | Stream module with Mux, SignalR hub, gifts, combos, battles, VODs, follows, subscriptions, chat moderation, Redis if scaled | Go-live dashboard, HLS viewer page, chat, gift overlay and battle UI, VODs, stream analytics |
| 5 | Brands module, verification, deals and applications, deal escrow, collabs, media kit PDF, creator analytics | Creator hub, marketplace, media kit, collabs, brand signup and dashboard, `/brands` if approved |
| 6 | AI referee and analyst through the Claude API, push notifications, performance and security hardening | Installable PWA, push prompt, AI panels for referees, Core Web Vitals work |

**Technical questions: settled and open**

- Does the current host keep WebSocket connections open and support the Redis client? Answer by a one-day test deployment before Phase 4 planning.
- How is the overall rank in the ELO response defined when ELO is stored per game? Settled: the overall rank shown is the highest tier across games, and leaderboards always filter by game.
- Settled defaults: chat retention 7 days, combo window 10 seconds, gift hold period 48 hours. They live in admin settings, not in code.
- Mux pricing against expected viewing hours has not been checked.
- Which identity verification provider supports BVN or NIN checks at an acceptable cost.
- Settled: TanStack Query is adopted alongside the typed client.

## 13. Live rooms, guests and moderation: technical design (added 3 December 2026)

Implements SRS section 12 (D11 to D13). It changes section 6: going live no longer depends on OBS and Mux alone.

**Streaming stack**

| Part | Design |
| --- | --- |
| Hosts and guests | A real-time WebRTC room per live, run by a managed provider (LiveKit is the default choice; Agora, Daily and Fishjam are compared on price before Phase 4). The browser publishes camera, mic and, on PC, screen share. |
| Viewers | Watch a composite of the room exported as HLS (room composite egress), so thousands of viewers do not each hold a real-time connection. Expect a few seconds of delay for viewers; chat and gifts stay instant over SignalR. |
| OBS (advanced) | Ingest by WHIP or RTMP into the same room, so OBS streams can also take guests. |
| Recording and clips | The provider records the composite to MP4 or HLS for VODs; the auto-clipper (AI-01) cuts from that recording. Mux is kept only if it is cheaper for VOD storage and clipping. |
| Access | The API issues short-lived room tokens with explicit grants: host (publish, admin), guest (publish after approval), viewer (no real-time token; HLS only). Tokens are never sent for guests before approval. |

**Guest flow.** Viewer taps Request to join, which needs a verified account. The request goes to the host over SignalR. On approval the API issues a guest token, and the guest previews camera and mic before joining. The host can mute, disable camera, remove or block; remove revokes the token in the provider at once. A maximum of 4 publishers per room is enforced on the server.

**Gifts to guests.** A gift targets a participant id. The ledger flow from section 5 is unchanged; only the recipient changes. Guest battles reuse the battle service with participant ids instead of stream ids.

**Moderation pipeline (AI-09, AI-10).** A worker samples a frame per tile every few seconds from the provider, plus chat, titles and OCR text. A classifier scores nudity, violence and likely minors; above the threshold the tile is blurred for viewers and a ModerationFlag is created. Payment-detection rules (account numbers, phone numbers, payment handles, external links) run on every message before broadcast. Gift laundering rules run on the ledger: alt-account rings, self-gifting through linked devices or payment cards, unusual velocity. Every automated action is reversible and logged; bans need a human.

**Data and battery.** Simulcast layers so each viewer gets the quality their network can take; phone hosts publish at 480p to 720p; audio-only and voice-only modes; adaptive bitrate on HLS.

**New tables.** LiveRooms, LiveParticipants, GuestRequests, ParticipantBlocks, FoundingMembers (or a flag and number on Users), FrameModerationResults.

**New endpoints (about 14).** `/api/live/rooms` (create, end), `/api/live/rooms/{id}/token`, `/api/live/rooms/{id}/requests` (request, approve, decline), `/api/live/rooms/{id}/participants/{pid}` (mute, camera off, remove, block), `/api/live/battles`, provider webhooks.

**Cost control.** Real-time minutes per publisher and egress minutes are logged per room in AiUsage-style rows; an admin budget and kill switch per feature, as in section 10A.

**Native app (backlog).** An Android app (Capacitor or React Native) using the platform screen-capture API to publish phone game screens into the same room. Built after traction.
