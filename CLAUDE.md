# CLAUDE.md — Kultvibe-web (frontend)

Next.js 15 (App Router), React 19, Tailwind, Zustand, Framer Motion. Deployed on Vercel from `main`.
The owner, Codemonk, is the only builder and decision maker. Work in small, reviewable steps.

## Hard rules

1. Never print, log or commit a secret. Never put a credential in a file git tracks.
2. Never submit a real signup, login or payment to production while testing. Use a mocked API
   (MSW or Playwright route mocks) or a local API with a local database.
3. Branch from `dev` (for example `feat/foundation`). Merge back with merge commits only: no squash,
   no rebase onto `main`. Do not merge to `main`.
4. Do not change Vercel project settings, DNS or hosting configuration.
5. Do not rename, remove or move any existing route. Keep the waitlist flow working exactly as it does today.
6. Backend migrations must be additive; never run `dotnet ef database update` against a non-local database.
7. If instructions conflict with the code you find, stop and ask; do not guess.

## Commands

| Task | Command |
| --- | --- |
| Dev server | `npm run dev` (http://localhost:3000) |
| Lint | `npm run lint` |
| Type-check | `npx tsc --noEmit` |
| Unit tests (Vitest) | `npm test` |
| End-to-end (Playwright, mocked API) | `npm run test:e2e` |
| Production build | `npm run build` |
| Regenerate API types | `npm run api:types` (set `API_SWAGGER_URL` to use a local API) |
| Screenshots of every route | `E2E_SCREENSHOTS=.artifacts/prompt2 npm run test:e2e` |

`NEXT_PUBLIC_API_BASE_URL` is baked in at build time; set it in `.env.local` for local work
(`.env*` is git-ignored).

## Where things live

- Design references: `docs/design/screens/*.html` (static renders of approved boards),
  `docs/design/assets/`, `docs/design/tokens.json`, and the board → route map in `docs/design/README.md`.
  They are references only. Never paste their HTML into the app; rebuild with our components and tokens.
- Specs: `docs/specs/SRS.md`, `docs/specs/TDD.md`. Owner override D3: legal review is not a gate.
- Product copy lives in `lib/brand.ts`. No marketing strings inside components.
- Components never call fetch: use `lib/api/client.ts` and the hooks in `lib/auth/session.tsx` (TanStack Query).
- The accounts mode (Closed / Preview / Open) comes from the API at runtime (`GET /api/public/config`,
  `useAccountsMode`); admins switch it in Admin → Accounts with no redeploy. `NEXT_PUBLIC_ACCOUNTS_OPEN`
  is only the fallback when that call fails (off unless "true"). `NEXT_PUBLIC_PHONE_VERIFICATION` shows the phone step (off unless "true"; must match the API flag).
- API types in `lib/api/types.ts` come from `npm run api:types`. Never hand-edit them.
- Sample content stays labelled Preview until its endpoint ships, then it is deleted, not mixed with real data.

## Design rules (from tokens.json)

- Yellow is the brand colour and the one primary action per screen. Red only for LIVE and errors.
  Green only for money in. Money is always ₦ with tabular figures.
- Money moves only via slide-to-confirm or PIN. Every gesture has a visible button alternative.
- No emoji in UI; inline stroke icons. Respect `prefers-reduced-motion`.
- Minimum touch target 44px; form inputs 16px.

## Mobile check

Check every changed page at 320, 360, 390, 768 and 1440 px: no horizontal scroll, nothing clipped.
