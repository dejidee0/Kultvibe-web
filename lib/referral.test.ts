import { beforeEach, describe, expect, it, vi } from 'vitest'
import { attribution, captureAttribution, referralLink, whatsappShareUrl } from './referral'

describe('referral attribution', () => {
  beforeEach(() => localStorage.clear())

  it('keeps ?ref= and ?utm_source= from the landing URL', () => {
    captureAttribution('?ref=AB12CD34&utm_source=tiktok')
    expect(attribution()).toEqual({ referralCode: 'AB12CD34', source: 'tiktok' })
  })

  it('prefers ?source= over utm_source and strips odd characters', () => {
    captureAttribution('?source=whats<app>&utm_source=x&ref=<script>')
    expect(attribution()).toEqual({ referralCode: 'script', source: 'whatsapp' })
  })

  it('a later visit without parameters keeps the earlier ones; a new ref replaces the old', () => {
    captureAttribution('?ref=FIRST111')
    captureAttribution('')
    expect(attribution().referralCode).toBe('FIRST111')
    captureAttribution('?ref=SECOND22')
    expect(attribution().referralCode).toBe('SECOND22')
  })

  it('expires after 30 days', () => {
    vi.useFakeTimers()
    captureAttribution('?ref=OLDCODE1')
    vi.setSystemTime(Date.now() + 31 * 24 * 3600 * 1000)
    expect(attribution().referralCode).toBeUndefined()
    vi.useRealTimers()
  })

  it('builds share links', () => {
    expect(referralLink('AB12CD34', 'https://kultvibe.com')).toBe('https://kultvibe.com/?ref=AB12CD34')
    expect(whatsappShareUrl('Join me', 'https://kultvibe.com/?ref=X')).toBe('https://wa.me/?text=Join%20me%20https%3A%2F%2Fkultvibe.com%2F%3Fref%3DX')
  })
})
