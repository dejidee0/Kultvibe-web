import { NextResponse, type NextRequest } from 'next/server'

// Route protection, part one (TDD 8): with accounts open, /dashboard/* needs the session
// marker or redirects to /login. This is only a convenience for the redirect; every
// protected API call is still checked by the API. With accounts closed the dashboard
// stays a public preview, exactly as before.
export function middleware(request: NextRequest) {
  if (process.env.NEXT_PUBLIC_ACCOUNTS_OPEN !== 'true') return NextResponse.next()
  if (request.cookies.get('kv_session')?.value === '1') return NextResponse.next()
  const login = request.nextUrl.clone()
  login.pathname = '/login'
  login.search = `?returnTo=${encodeURIComponent(request.nextUrl.pathname + request.nextUrl.search)}`
  return NextResponse.redirect(login)
}

export const config = { matcher: ['/dashboard', '/dashboard/:path*', '/onboarding'] }
