import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

// G3: RFC 9116. Fails 30 days before Expires so CI reminds us to roll it forward (keep it under a year ahead).
describe('/.well-known/security.txt', () => {
  const text = readFileSync(join(process.cwd(), 'public', '.well-known', 'security.txt'), 'utf8')
  const field = (name: string) => text.split('\n').find(l => l.startsWith(name + ': '))?.slice(name.length + 2)

  it('names the security contact', () => expect(field('Contact')).toBe('mailto:hello@kultvibe.com'))

  it('has an Expires between 30 days and a year ahead', () => {
    const expires = Date.parse(field('Expires') ?? '')
    const day = 24 * 60 * 60 * 1000
    expect(expires - Date.now()).toBeGreaterThan(30 * day)
    expect(expires - Date.now()).toBeLessThan(366 * day)
  })
})
