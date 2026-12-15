# Security — KultVibe web

## Reporting a vulnerability

Email **hello@kultvibe.com**. This is the contact in `https://www.kultvibe.com/.well-known/security.txt`
and `https://api.kultvibe.com/.well-known/security.txt`. In your report, include:

- the page,
- the steps to reproduce it,
- what an attacker gains.

Ground rules:

- Do not test against other people's accounts or data.
- Do not run automated scanners against production.
- Give us reasonable time to fix the issue before you disclose it.

We reply within 3 working days.

The API keeps the data, so most controls, the full threat model, the incident steps and the
"before real money" checklist live in `kultvibe-api/SECURITY.md`. This file covers the browser side.

## Threat model (browser side)

| Threat | Controls |
| --- | --- |
| Cross-site scripting | React escaping. Rich text is rendered from the API's sanitised Markdown. Strict CSP: one nonce per request, `'strict-dynamic'`, no `unsafe-inline` scripts, `object-src 'none'`, `base-uri 'self'` (C2) |
| Clickjacking | `frame-ancestors 'none'` and `X-Frame-Options: DENY` |
| Data sent to unknown hosts | CSP `connect-src` allows only our API (https and wss), Cloudinary uploads, Turnstile, Vercel Live, Pusher and Sentry (when a DSN is set) |
| Session theft | The refresh token is an `HttpOnly`, `Secure`, `SameSite=Strict` cookie named `__Host-kv_refresh`, owned by the API. The access token is kept in memory only. Cookie calls send `X-KV-Client` and the API checks `Origin` (C3) |
| Downgrade and sniffing | HSTS for one year with `includeSubDomains`, `upgrade-insecure-requests`, `nosniff` |
| Device and sensor abuse | `Permissions-Policy`: camera, microphone, geolocation, payment and USB are off |
| Bots on signup and sign-in | Invisible Cloudflare Turnstile when the site key is set (B1) |
| Secrets in the bundle | Only `NEXT_PUBLIC_*` values reach the browser. `npm run check:bundle` fails CI if a secret-shaped string or a server env var name appears in the build output (D5) |
| Leaky error reports | Sentry runs only when `NEXT_PUBLIC_SENTRY_DSN` is set. It sends no default PII and no replay, and every event and breadcrumb is scrubbed of tokens, passwords, codes, emails and phone numbers (F1) |
| Image metadata | The API signs every avatar upload with a Cloudinary transformation, and the re-encode removes EXIF and GPS data (C4) |
| Dependencies | `npm ci` installs from the lockfile. Actions are pinned to SHAs. Weekly grouped Dependabot updates. CI runs `npm audit --audit-level=high`, Semgrep and gitleaks over the full history (D1–D4) |

## Environment variables

Every variable is public and baked in at build time. Set them in Vercel → Project → Environment Variables.
None of them is a secret, and a server-only secret must never be given a `NEXT_PUBLIC_` name.

| Variable | Purpose | Default |
| --- | --- | --- |
| `NEXT_PUBLIC_API_BASE_URL` | API origin. It is also added to the CSP | `https://api.kultvibe.com` |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Turns on the invisible bot check. The API flag `Features:Turnstile` must match | unset, so off |
| `NEXT_PUBLIC_SENTRY_DSN` | Turns on browser error reporting | unset, so off |
| `NEXT_PUBLIC_SENTRY_ENVIRONMENT` | Sentry environment name | `production` / `development` |
| `NEXT_PUBLIC_SENTRY_RELEASE` | Release name for Sentry | `kultvibe-web@<first 12 chars of the Vercel commit SHA>` |
| `NEXT_PUBLIC_ACCOUNTS_OPEN`, `NEXT_PUBLIC_PHONE_VERIFICATION` | Fallbacks for the API-driven flags | off |

**Rotation.** To change the Turnstile site key or the Sentry DSN, rotate it in its dashboard, update the
variable in Vercel and redeploy. For the Turnstile key, also update the API's `Turnstile:*` keys.

## Incident steps (frontend)

1. A bad deploy: in Vercel, promote the previous production deployment. This is instant.
2. A suspected XSS or injected script: check the CSP reports and the Sentry issues, then fix and deploy.
   If the API is involved, follow the API incident steps.
3. A leaked key in the repo: rotate it first, then remove it. gitleaks in CI blocks it from coming back.

## Security.txt

`public/.well-known/security.txt` has a fixed `Expires` date. A unit test fails 30 days before that date,
so CI reminds us to roll it forward. Keep it less than a year ahead.
