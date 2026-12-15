import { describe, expect, it } from 'vitest'
import type { ErrorEvent } from '@sentry/browser'
import { scrub, scrubData } from './scrub'
import { initSentry, scrubEvent } from '@/lib/monitoring/sentry'

describe('scrub (E3/F1)', () => {
  it.each([
    ['Login for ada.lovelace@example.com failed', 'Login for a***@example.com failed'],
    ['SMS to 2348031234567', 'SMS to 234803*******'],
    ['call 08101234567', 'call 0810*******'],
    ['Authorization: Bearer abc.def', 'Authorization: Bearer [redacted]'],
    ['t eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxIn0.c2lnbmF0dXJl x', 't [jwt] x'],
    ['{"password":"hunter2","code":"123456"}', '{"password":[redacted],"code":[redacted]}'],
    ['statusCode 500', 'statusCode 500'],
  ])('%s', (input, expected) => expect(scrub(input)).toBe(expected))

  it('drops sensitive keys in nested data', () => {
    expect(scrubData({ a: { Password: 'x', email: 'bo@x.co' }, otpCode: '1', list: ['c@d.ng'] }))
      .toEqual({ a: { Password: '[redacted]', email: 'b***@x.co' }, otpCode: '[redacted]', list: ['c***@d.ng'] })
  })

  it('scrubs a whole Sentry event', () => {
    const e = scrubEvent({
      type: undefined,
      message: 'failed for ada@example.com',
      user: { email: 'ada@example.com', ip_address: '1.2.3.4' },
      exception: { values: [{ value: 'token=abc123' }] },
      request: { url: 'https://www.kultvibe.com/reset?token=abc&email=ada@example.com', cookies: { a: 'b' }, headers: { Authorization: 'Bearer x', 'User-Agent': 'ua' } },
      breadcrumbs: [{ message: 'POST /api/auth/login ada@example.com', data: { password: 'p' } }],
    } as ErrorEvent)
    const text = JSON.stringify(e)
    for (const leak of ['ada@', 'abc123', '1.2.3.4', 'Bearer x', 'token=abc', '"p"']) expect(text).not.toContain(leak)
    expect(e.user).toBeUndefined()
    expect(e.request?.headers?.['User-Agent']).toBe('ua')
  })

  it('stays off without a DSN', async () => {
    expect(await initSentry()).toBe(false)
  })
})
