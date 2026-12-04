# KultVibe frontend status

Updated: 2026-12-04

Current phase: Phase 1, waitlist (live). Phase 0 design is approved; specs are in `docs/specs/` (SRS and TDD v3.0) and the approved boards in `docs/design/`.

Backend is live at https://api.kultvibe.com; see the live deployment details below.

## Done

- Prompt 3 (Phase 2 modules): leaderboards (global/region/city × weekly/monthly/all × game, city rivalry, recruiters), public profiles, tournaments with free registration, dashboard home/rank/tournaments/notifications/settings, new Teams, Referrals and Admin pages, header search, SignalR notifications, Founding badges and welcome step, referral links with WhatsApp sharing and `?ref=`/source tracking. Sample modules for tournaments, players and leaderboards are deleted; wallet, credits, streams, creators and community stay labelled Preview. `NEXT_PUBLIC_PHONE_VERIFICATION` (off) shows the phone step in Settings.

- Every route is rebuilt to its approved board (docs/design/screens) with the Ink design system site-wide (Inter + Barlow Condensed, Ink colours; the legacy `kv-*` palette is removed). Sample content stays labelled Preview, with no simulated viewer counts or countdowns.
- Phase 2 accounts are built (register, OTP, onboarding, login, reset, Google/Discord behind flags) and switched off: with `NEXT_PUBLIC_ACCOUNTS_OPEN` unset, /login and /register show "Accounts open soon" with the waitlist, and the dashboard stays a public preview.
- Typed API client from Swagger + TanStack Query; access token in memory only; silent refresh; middleware redirects /dashboard when accounts are open and there is no session.
- Waitlist form sends `fullName`, `email`, `userType` (Gamer, Creator or Brand), optional `gamerTag`, `primaryGame` (gamers), `companyName` (required for brands) and up to three `interests` (Music, Tech, Lifestyle). It no longer sends `primaryVertical`; the API still accepts it from older clients.
- Browser calls the API directly, preserving the backend's per-client-IP limiter behavior; the old Resend handler is removed.
- Signup succeeds only after HTTP 201 with valid ApiResponse signup data. Validation, duplicate, rate-limit, network, and server errors remain errors.
- The waitlist form does not request an account password or claim to create an account.
- Automated tests: Vitest unit tests (`npm test`) and Playwright end-to-end tests against a production build with a mocked API (`npm run test:e2e`).
- Local mocked client checks passed for success, validation, duplicates, rate limiting, server/network failures, malformed success, and production API URL configuration.
- Private .env files and .next are ignored; .env.example is a sanitized public-configuration template.

## Pending

- Check the HTTPS certificate renewal in late January 2027.
- `HEAD /api/health` returns 405 on the live API; fixed on the backend `feat/foundation` branch, not yet deployed.
- Merge `feat/foundation` to `dev`, verify, then release `dev` to `main` (owner's call).
- Phase 1 implements waitlist signup; account and login behavior belong to later work.

## Live deployment

- Backend: https://api.kultvibe.com, hosted on SmarterASP. DNS is CNAME `api` -> `mykultvibe-001-site1.ktempurl.com`; DNS is managed in Vercel because the domain uses Vercel nameservers, and the domain is registered at Namecheap.
- HTTPS uses a SmarterASP free Let's Encrypt certificate, expiring 2027-02-04. Check renewal in late January 2027.
- The API serves `/.well-known` before HTTPS redirection so ACME certificate validation and renewal work.
- Hosting-level Basic authentication on the SmarterASP site is disabled; it had blocked all requests with HTTP 401. The API's admin endpoints retain their own authentication.
- Production CORS allows https://kultvibe.com, https://www.kultvibe.com, and https://kultvibe.vercel.app. The apex domain redirects to https://www.kultvibe.com.
- SmarterASP server IP 208.98.35.144 is authorised in Brevo. Live confirmation-email delivery was verified in a real inbox.
- Known low-priority issue on the live API: `HEAD /api/health` returns 405 (fixed in the backend branch above); `GET /api/health` returns 200.
- Product direction (settled): three pillars, Compete, Stream and Earn, and three user types, Gamer, Creator and Brand. Music, Tech and Lifestyle are interest votes, not product pillars. The legacy `Vertical` enum and `PrimaryVertical` column stay for stored data.

## Run locally

1. Run `npm ci` in this repository.
2. Optionally copy `.env.example` to `.env.local` and set `NEXT_PUBLIC_API_BASE_URL=http://localhost:5080` for local development; the template defaults to the live HTTPS API. With no variable in development, the API URL defaults to localhost.
3. Start the configured .NET backend in Development on port 5080, then run `npm run dev` here on port 3000.
4. Use the waitlist modal. Production builds require the public API base URL explicitly; they do not fall back to localhost.

See [waitlist integration setup](waitlist-integration.md) for the API contract and CORS setup. Do not put backend email, database, or admin credentials in frontend environment files.

## Deployment targets

- Backend: SmarterASP, IIS in-process hosting, deployed from the sibling backend repository through Web Deploy.
- Frontend: Vercel; merging the web repository into main triggers the production deploy. Vercel settings and environment variables are managed separately.
