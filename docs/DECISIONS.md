# KultVibe decisions

- 2026-11-05: Use SmarterASP instead of Railway for backend hosting. The frontend deployment target remains Vercel.
- 2026-11-05: Use a single hosted environment on the free tier; do not provision a separate hosted staging environment.
- 2026-11-05: Limit public waitlist signup per client IP to 10 requests per hour, with no queue and a JSON ApiResponse for HTTP 429.
- 2026-11-05: The Brevo sender domain is authenticated. Prior delivery was confirmed by the recipient. ConfirmationEmailSent records successful provider acceptance, rather than a delivery receipt.
- 2026-11-05: Enable production Swagger through Swagger:Enabled. The tracked default is false; the ignored production configuration enables it.
- 2026-11-05: Admin endpoints use Basic auth in Phase 1, replaced by JWT in Phase 2. Credentials stay outside tracked files and reports.
- 2026-11-05: (Superseded 2026-11-07) Open item on six verticals versus two pillars. Existing Vertical enum values are never removed.
- 2026-11-05: Backend deployment status is pending. No backend deployment has been completed at this checkpoint. Backend Web Deploy is authorized only after hygiene, publication, and readiness gates pass; frontend deployment is not authorized in this run.

- 2026-11-06: Backend is live at https://api.kultvibe.com. DNS is CNAME api -> mykultvibe-001-site1.ktempurl.com, managed in Vercel DNS because the domain uses Vercel nameservers; the domain is registered at Namecheap.
- 2026-11-06: Use SmarterASP's free Let's Encrypt HTTPS certificate, expiring 2027-02-04. Check renewal in late January 2027. The API serves /.well-known before HTTPS redirection for ACME validation and renewal.
- 2026-11-06: Disable hosting-level Basic authentication on the SmarterASP site; it had blocked all requests with HTTP 401. API admin authentication remains enabled.
- 2026-11-06: Canonical frontend URL is https://www.kultvibe.com; kultvibe.com redirects to www. Production CORS allows https://kultvibe.com, https://www.kultvibe.com, and https://kultvibe.vercel.app.
- 2026-11-06: SmarterASP server IP 208.98.35.144 is authorised in Brevo. Live confirmation-email delivery was verified in a real inbox; the stored confirmation flag still records provider acceptance rather than a delivery receipt.
- 2026-11-06: Record HEAD /api/health returning 405 as a known low-priority issue; GET /api/health returns 200.
- 2026-11-06: (Superseded 2026-11-07) Six verticals versus two pillars was still open.
- 2026-11-07: Settled by the owner: the waitlist asks for a user type (Gamer, Creator or Brand; missing means Gamer; Brand requires a company name) plus up to three optional interest votes (Music, Tech, Lifestyle). The form stops sending `primaryVertical`; the API keeps accepting it, and the `Vertical` enum and `PrimaryVertical` column stay forever.
- 2026-11-30: SRS and TDD v3.0 adopted (`docs/specs/`): three pillars, Compete, Stream and Earn. Six verticals become content categories and interest votes. The owner is the sole decision maker and builder.
- 2026-12-01: Phase 0 boards approved (`docs/design/`). The Ink tokens are added alongside the legacy `kv-*` palette (no remapping); Inter and Barlow Condensed apply only inside the opt-in `.ink` scope. Public nav items and routes stay as they are; only their styling follows the boards.
- 2026-12-01: Dashboard sidebar uses the board's list where a route exists (Home, Tournaments, Rank, Wallet, Go live, Settings). Matches and Achievements are left out until their index pages exist.
- 2026-12-01: `/design-system` is a dev-only showcase. It returns 404 in production unless the server sets `KV_DESIGN_SYSTEM=1`, which only the local Playwright run does.
- 2026-12-01: Hackathon and CTF sample items are removed from the Discover feed: both are backlog features (SRS section 10).
- 2026-12-02: Prompt 2: the boards are the target for every page. Ink is site-wide; the `kv-*` palette and the components the rebuild replaced are removed. Public layout is full width (no channel side panel); nav items and routes are unchanged.
- 2026-12-02: New owner-approved routes: /verify, /forgot-password, /reset-password, /onboarding. Accounts stay closed until NEXT_PUBLIC_ACCOUNTS_OPEN=true is set in Vercel (build-time) and Features:AccountsOpen=true on the API.
- 2026-12-02: Sample streams show a PREVIEW chip instead of LIVE and viewer counts; sample posts and groups show no like or member counts; countdowns on sample matches and tournaments are replaced by static times (SRS STR-15, XCT-14).
- 2026-12-02: Money actions (withdraw, send gift, submit result) use slide-to-confirm; while the APIs are not live they explain that and charge nothing. Gift sheet supports hold-to-combo with -/+ buttons as the fallback.
- 2026-12-02: Mobile /streams opens with the L1 vertical snap feed; mobile dashboard uses L2 live stories and swipe cards; wallet uses L3 swipe cards; notifications use L4 swipe rows. Every gesture has a button alternative.
- 2026-12-02: The middleware uses a non-secret kv_session=1 marker cookie for the /dashboard redirect; the API remains the authority, and the dashboard shell redirects when the API says the session ended.
