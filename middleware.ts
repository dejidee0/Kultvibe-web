import { NextResponse, type NextRequest } from 'next/server'

// Two jobs on every page request:
//
// 1. Content-Security-Policy with a fresh nonce (Prompt 5, C2). Next.js reads the nonce from the
//    request's CSP header and puts it on its own scripts; 'strict-dynamic' lets those scripts load
//    what they need (Turnstile) while any injected inline script is blocked. Pages render per request
//    so each response gets its own nonce.
// 2. Route protection, part one (TDD 8): with accounts open, /dashboard/*, /org/*, /referee/* and /onboarding need the
//    session marker or redirect to /login. This is only a convenience for the redirect; every
//    protected API call is still checked by the API. With accounts closed the dashboard stays a
//    public preview, exactly as before.

const PROTECTED = /^\/(dashboard(\/.*)?|org(\/.*)?|referee(\/.*)?|onboarding)$/

function origin(url: string | undefined): string | null {
  if (!url) return null
  try { return new URL(url).origin } catch { return null }
}

export function contentSecurityPolicy(nonce: string, dev = process.env.NODE_ENV !== 'production'): string {
  const api = origin(process.env.NEXT_PUBLIC_API_BASE_URL) ?? 'https://api.kultvibe.com'
  const apiWs = api.replace(/^http/, 'ws')
  const sentry = origin(process.env.NEXT_PUBLIC_SENTRY_DSN)
  const directives: Record<string, string[]> = {
    'default-src': ["'self'"],
    // Hosts after 'strict-dynamic' are ignored by modern browsers and only help older ones.
    'script-src': ["'self'", `'nonce-${nonce}'`, "'strict-dynamic'", 'https://challenges.cloudflare.com', 'https://vercel.live', ...(dev ? ["'unsafe-eval'"] : [])],
    'style-src': ["'self'", "'unsafe-inline'"],
    // api.cloudinary.com: short-lived signed links to private match evidence (Prompt 6 A10).
    'img-src': ["'self'", 'data:', 'blob:', 'https://res.cloudinary.com', 'https://api.cloudinary.com', 'https://api.dicebear.com', 'https://vercel.live', 'https://vercel.com'],
    'font-src': ["'self'", 'https://vercel.live'],
    'media-src': ["'self'", 'blob:', 'https://res.cloudinary.com'],
    'connect-src': ["'self'", api, apiWs, 'https://api.cloudinary.com', 'https://challenges.cloudflare.com', 'https://vercel.live', 'wss://ws-us3.pusher.com',
      ...(sentry ? [sentry] : []), ...(dev ? ['ws:', 'http://localhost:5080'] : [])],
    'frame-src': ['https://challenges.cloudflare.com', 'https://vercel.live'],
    'worker-src': ["'self'", 'blob:'],
    'manifest-src': ["'self'"],
    'object-src': ["'none'"],
    'base-uri': ["'self'"],
    'form-action': ["'self'"],
    'frame-ancestors': ["'none'"],
  }
  const policy = Object.entries(directives).map(([k, v]) => `${k} ${Array.from(new Set(v)).join(' ')}`)
  // Only for a real HTTPS API: with the e2e suite's http:// mock API it would rewrite every mocked call.
  if (!dev && api.startsWith('https:')) policy.push('upgrade-insecure-requests')
  return policy.join('; ')
}

export function middleware(request: NextRequest) {
  if (process.env.NEXT_PUBLIC_ACCOUNTS_OPEN === 'true' && PROTECTED.test(request.nextUrl.pathname) && request.cookies.get('kv_session')?.value !== '1') {
    const login = request.nextUrl.clone()
    login.pathname = '/login'
    login.search = `?returnTo=${encodeURIComponent(request.nextUrl.pathname + request.nextUrl.search)}`
    return NextResponse.redirect(login)
  }

  const nonce = btoa(crypto.randomUUID())
  const csp = contentSecurityPolicy(nonce)
  const headers = new Headers(request.headers)
  headers.set('x-nonce', nonce)
  headers.set('Content-Security-Policy', csp)
  const response = NextResponse.next({ request: { headers } })
  response.headers.set('Content-Security-Policy', csp)
  return response
}

export const config = {
  matcher: [
    {
      // Pages only: not static files, images, Next internals or metadata routes.
      source: '/((?!api|_next/static|_next/image|favicon.ico|robots.txt|sitemap.xml|\\.well-known|.*\\.(?:png|jpg|jpeg|gif|svg|webp|avif|ico|mp4|webm|json|txt|xml|woff2?|lottie)$).*)',
      missing: [
        { type: 'header', key: 'next-router-prefetch' },
        { type: 'header', key: 'purpose', value: 'prefetch' },
      ],
    },
  ],
}
