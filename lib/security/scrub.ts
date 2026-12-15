// Prompt 5 (E3/F1): the same masking rules as the API's LogScrubber, for anything the browser reports.
const JWT = /eyJ[A-Za-z0-9_-]{5,}\.[A-Za-z0-9_-]{5,}\.[A-Za-z0-9_-]{5,}/g
const AUTH = /\b(Bearer|Basic)\s+[A-Za-z0-9._~+/=-]+/gi
const PAIR = /(?<![A-Za-z0-9_])("?(?:password|passwd|secret|token|access_token|refresh_token|otp|code|pin|signature|kv_refresh|__Host-kv_refresh)"?\s*[:=]\s*)("[^"]*"|[^\s&,;}"]+)/gi
const EMAIL = /\b([A-Za-z0-9])[A-Za-z0-9._%+-]*@([A-Za-z0-9.-]+\.[A-Za-z]{2,})\b/g
const PHONE = /(\+?234|0)([789][01]\d)\d{7}\b/g

export function scrub(text: string): string
export function scrub(text: string | undefined): string | undefined
export function scrub(text: string | undefined): string | undefined {
  if (!text) return text
  return text
    .replace(JWT, '[jwt]')
    .replace(AUTH, (_, scheme: string) => `${scheme} [redacted]`)
    .replace(PAIR, (_, key: string) => `${key}[redacted]`)
    .replace(EMAIL, (_, first: string, domain: string) => `${first}***@${domain}`)
    .replace(PHONE, (_, prefix: string, net: string) => `${prefix}${net}*******`)
}

const SENSITIVE = /(password|secret|token|otp|^code$|^pin$|signature|cookie|authorization|turnstile)/i

/** Deep-copies plain data with sensitive keys dropped and every string scrubbed. */
export function scrubData<T>(value: T, depth = 0): T {
  if (depth > 6 || value == null) return value
  if (typeof value === 'string') return scrub(value) as T
  if (Array.isArray(value)) return value.map(v => scrubData(v, depth + 1)) as T
  if (typeof value === 'object') {
    const out: Record<string, unknown> = {}
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) out[k] = SENSITIVE.test(k) ? '[redacted]' : scrubData(v, depth + 1)
    return out as T
  }
  return value
}
