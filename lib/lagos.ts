// Organisers think in Lagos time (WAT, UTC+1, no daylight saving). A datetime-local input holds
// "YYYY-MM-DDTHH:mm" with no zone, so these convert between that and ISO UTC for the API.

const offsetMs = 3600_000

/** ISO (UTC) → "YYYY-MM-DDTHH:mm" in Lagos time. */
export function isoToLagosInput(iso: string): string {
  const t = Date.parse(iso)
  return Number.isNaN(t) ? '' : new Date(t + offsetMs).toISOString().slice(0, 16)
}

/** "YYYY-MM-DDTHH:mm" in Lagos time → ISO (UTC). Empty string for anything unparseable. */
export function lagosInputToIso(value: string): string {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)) return ''
  const t = Date.parse(`${value}:00Z`)
  return Number.isNaN(t) ? '' : new Date(t - offsetMs).toISOString()
}

/** "Sat 20 Dec, 18:00" in Lagos time. */
export function formatLagos(iso: string | null | undefined): string {
  if (!iso) return ''
  const t = Date.parse(iso)
  if (Number.isNaN(t)) return ''
  return new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Africa/Lagos' }).format(t)
}
