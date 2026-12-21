import { afterEach, describe, expect, it, vi } from 'vitest'
import { contentSecurityPolicy } from '@/middleware'

const directive = (csp: string, name: string) => csp.split('; ').find(d => d.startsWith(name + ' '))?.split(' ').slice(1) ?? []

describe('Content-Security-Policy (C2)', () => {
  afterEach(() => vi.unstubAllEnvs())

  it('is strict in production: nonce scripts only, no framing, no plugins', () => {
    vi.stubEnv('NEXT_PUBLIC_API_BASE_URL', 'https://api.kultvibe.com')
    const csp = contentSecurityPolicy('abc123', false)
    const script = directive(csp, 'script-src')
    expect(script).toContain("'nonce-abc123'")
    expect(script).toContain("'strict-dynamic'")
    expect(script).not.toContain("'unsafe-inline'")
    expect(script).not.toContain("'unsafe-eval'")
    expect(directive(csp, 'frame-ancestors')).toEqual(["'none'"])
    expect(directive(csp, 'object-src')).toEqual(["'none'"])
    expect(directive(csp, 'connect-src')).toEqual(expect.arrayContaining(['https://api.kultvibe.com', 'wss://api.kultvibe.com', 'https://api.cloudinary.com', 'https://challenges.cloudflare.com']))
    expect(directive(csp, 'frame-src')).toContain('https://challenges.cloudflare.com')
    expect(directive(csp, 'img-src')).toContain('https://res.cloudinary.com')
    // Private match evidence is shown through short-lived signed links on the API host.
    expect(directive(csp, 'img-src')).toContain('https://api.cloudinary.com')
    expect(csp).toContain('upgrade-insecure-requests')
    expect(csp).not.toContain('localhost')
  })

  it('allows the Sentry ingest origin only when a DSN is configured', () => {
    expect(contentSecurityPolicy('n', false)).not.toContain('sentry.io')
    vi.stubEnv('NEXT_PUBLIC_SENTRY_DSN', 'https://pub@o123.ingest.de.sentry.io/456')
    expect(directive(contentSecurityPolicy('n', false), 'connect-src')).toContain('https://o123.ingest.de.sentry.io')
  })

  it('does not upgrade requests when the API is plain http (the e2e mock API)', () => {
    vi.stubEnv('NEXT_PUBLIC_API_BASE_URL', 'http://api.kultvibe.test')
    const csp = contentSecurityPolicy('n', false)
    expect(csp).not.toContain('upgrade-insecure-requests')
    expect(directive(csp, 'connect-src')).toContain('http://api.kultvibe.test')
  })

  it('relaxes only what the dev server needs', () => {
    const csp = contentSecurityPolicy('n', true)
    expect(directive(csp, 'script-src')).toContain("'unsafe-eval'")
    expect(csp).not.toContain('upgrade-insecure-requests')
  })
})
