// Referral and channel attribution (?ref= and ?source= / ?utm_source=). Captured on the first
// page a visitor lands on, kept for 30 days in this browser, and sent with the waitlist signup
// and with account registration. Nothing here is secret.

const REF_KEY = 'kv_ref'
const SOURCE_KEY = 'kv_source'
const TTL_MS = 30 * 24 * 3600 * 1000

type Stored = { value: string; at: number }

function read(key: string): string | undefined {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return undefined
    const item = JSON.parse(raw) as Stored
    if (Date.now() - item.at > TTL_MS) { localStorage.removeItem(key); return undefined }
    return item.value
  } catch { return undefined }
}

function write(key: string, value: string) {
  try { localStorage.setItem(key, JSON.stringify({ value, at: Date.now() } satisfies Stored)) } catch { /* private mode */ }
}

const clean = (value: string | null, max: number) => {
  const v = (value ?? '').trim().replace(/[^A-Za-z0-9_\-.]/g, '').slice(0, max)
  return v || undefined
}

/** Call once per page load. A new ?ref= replaces an older one (last click wins). */
export function captureAttribution(search: string) {
  const params = new URLSearchParams(search)
  const ref = clean(params.get('ref'), 32)
  const source = clean(params.get('source') ?? params.get('utm_source'), 40)
  if (ref) write(REF_KEY, ref)
  if (source) write(SOURCE_KEY, source)
}

export function attribution(): { referralCode?: string; source?: string } {
  if (typeof window === 'undefined') return {}
  return { referralCode: read(REF_KEY), source: read(SOURCE_KEY) }
}

/** Link a person shares: lands on the home page with their code. */
export function referralLink(code: string, origin = typeof window !== 'undefined' ? window.location.origin : 'https://kultvibe.com') {
  return `${origin}/?ref=${encodeURIComponent(code)}`
}

export function whatsappShareUrl(text: string, link: string) {
  return `https://wa.me/?text=${encodeURIComponent(`${text} ${link}`)}`
}
