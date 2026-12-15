import { describe, expect, it } from 'vitest'
// @ts-expect-error -- plain ESM script without type declarations
import { scanText } from '../../scripts/check-bundle.mjs'

type Finding = { rule: string; name?: string }
const rules = (text: string, env: Record<string, string> = {}) => (scanText(text, env) as Finding[]).map(f => f.name ? `${f.rule}:${f.name}` : f.rule)

describe('bundle check (D5)', () => {
  it('passes ordinary client code with public env vars', () => {
    expect(rules('const u = "https://api.kultvibe.com"; process.env.NEXT_PUBLIC_API_BASE_URL; process.env.NODE_ENV')).toEqual([])
  })
  it('flags server env var names left in the bundle', () => {
    expect(rules('fetch(process.env.TERMII_API_KEY)')).toEqual(['server env var referenced:TERMII_API_KEY'])
  })
  it('flags secret-shaped strings', () => {
    const fake = ['-----BEGIN', 'PRIVATE KEY-----'].join(' ')
    expect(rules(fake)).toContain('private key')
    expect(rules('ghp_' + 'a'.repeat(36))).toContain('GitHub token')
    expect(rules('Server=x;User Id=y;Password=z;')).toContain('connection string')
  })
  it('flags the value of a secret-named variable, by name only', () => {
    const value = 'value-that-must-stay-server-side'
    expect(rules(`x="${value}"`, { SOME_SECRET: value, NEXT_PUBLIC_SITE: value })).toEqual(['secret env value in bundle:SOME_SECRET'])
  })
})
