// Prompt 5 (F1): browser error reporting. Off unless NEXT_PUBLIC_SENTRY_DSN is set at build time.
// The SDK is loaded lazily so pages without a DSN never download it.
import type { ErrorEvent, Breadcrumb } from '@sentry/browser'
import { scrub, scrubData } from '@/lib/security/scrub'

export const sentryDsn = () => process.env.NEXT_PUBLIC_SENTRY_DSN?.trim() || ''
export const sentryRelease = () => process.env.NEXT_PUBLIC_SENTRY_RELEASE || 'kultvibe-web@local'

export function scrubEvent(event: ErrorEvent): ErrorEvent {
  delete event.user
  if (event.message) event.message = scrub(event.message)
  for (const ex of event.exception?.values ?? []) if (ex.value) ex.value = scrub(ex.value)
  if (event.request) {
    delete event.request.cookies
    delete event.request.data
    if (event.request.url) event.request.url = scrub(event.request.url.replace(/([?&](?:token|code|email)=)[^&]*/gi, '$1[redacted]'))
    if (event.request.query_string) event.request.query_string = '[redacted]'
    if (event.request.headers) event.request.headers = scrubData(event.request.headers)
  }
  if (event.extra) event.extra = scrubData(event.extra)
  if (event.contexts) event.contexts = scrubData(event.contexts)
  if (event.breadcrumbs) event.breadcrumbs = event.breadcrumbs.map(scrubBreadcrumb)
  return event
}

export function scrubBreadcrumb(b: Breadcrumb): Breadcrumb {
  return { ...b, message: scrub(b.message), data: b.data ? scrubData(b.data) : b.data }
}

let started = false
export async function initSentry(): Promise<boolean> {
  const dsn = sentryDsn()
  if (!dsn || started || typeof window === 'undefined') return false
  started = true
  const Sentry = await import('@sentry/browser')
  Sentry.init({
    dsn,
    release: sentryRelease(),
    environment: process.env.NEXT_PUBLIC_SENTRY_ENVIRONMENT || process.env.NODE_ENV,
    // SDK v11 replaced sendDefaultPii with dataCollection: collect no user info, cookies, headers, bodies or query strings.
    dataCollection: { userInfo: false, cookies: false, httpHeaders: false, httpBodies: [], urlQueryParams: false },
    tracesSampleRate: 0,
    // No session replay or user feedback widgets: nothing that records what people type.
    integrations: (defaults) => defaults.filter(i => i.name !== 'Replay'),
    beforeSend: (event) => scrubEvent(event),
    beforeBreadcrumb: (b) => scrubBreadcrumb(b),
  })
  return true
}
