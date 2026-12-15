// Cloudflare Turnstile (Prompt 5, B1). Off unless NEXT_PUBLIC_TURNSTILE_SITE_KEY is set; the API only
// checks tokens when its Features:Turnstile flag is on, so both are switched on together.
//
// One invisible widget, created on first use: each protected request asks for a fresh single-use token.
// If Cloudflare decides a visitor must interact, the widget shows itself in a small panel at the bottom
// of the screen. If the script cannot load, the request goes ahead without a token and the API decides.

export const TURNSTILE_HEADER = 'X-Turnstile-Token'

/** Requests that need a Turnstile token (method + path). */
const PROTECTED: [string, RegExp][] = [
  ['POST', /^\/api\/auth\/(register|login|resend-otp|forgot-password)$/],
  ['POST', /^\/api\/waitlist$/],
  ['POST', /^\/api\/users\/me\/phone$/],
]

export function needsTurnstile(method: string, path: string): boolean {
  return turnstileSiteKey() !== null && PROTECTED.some(([m, p]) => m === method.toUpperCase() && p.test(path))
}

export function turnstileSiteKey(): string | null {
  const key = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY
  return key && key.trim() ? key.trim() : null
}

type TurnstileApi = {
  render: (el: HTMLElement, options: Record<string, unknown>) => string
  execute: (id: string) => void
  reset: (id: string) => void
}
declare global { interface Window { turnstile?: TurnstileApi } }

const SCRIPT_URL = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'
let scriptPromise: Promise<TurnstileApi | null> | null = null
let widget: { id: string; container: HTMLElement } | null = null
let pending: { resolve: (token: string | null) => void } | null = null
let queue: Promise<unknown> = Promise.resolve()

function loadScript(): Promise<TurnstileApi | null> {
  if (typeof window === 'undefined') return Promise.resolve(null)
  if (window.turnstile) return Promise.resolve(window.turnstile)
  scriptPromise ??= new Promise(resolve => {
    const script = document.createElement('script')
    script.src = SCRIPT_URL
    script.async = true
    script.onload = () => resolve(window.turnstile ?? null)
    script.onerror = () => { scriptPromise = null; resolve(null) }
    document.head.appendChild(script)
  })
  return scriptPromise
}

function settle(token: string | null) {
  const p = pending
  pending = null
  if (widget) widget.container.style.display = 'none'
  p?.resolve(token)
}

async function ensureWidget(api: TurnstileApi, siteKey: string) {
  if (widget) return widget
  const container = document.createElement('div')
  container.setAttribute('aria-live', 'polite')
  container.style.cssText = 'display:none;position:fixed;left:50%;bottom:16px;transform:translateX(-50%);z-index:100;padding:8px;background:#17171A;border:1px solid #2A2A2E'
  document.body.appendChild(container)
  const id = api.render(container, {
    sitekey: siteKey,
    execution: 'execute',
    appearance: 'interaction-only',
    'before-interactive-callback': () => { container.style.display = 'block' },
    callback: (token: string) => settle(token),
    'error-callback': () => settle(null),
    'expired-callback': () => settle(null),
    'timeout-callback': () => settle(null),
  })
  widget = { id, container }
  return widget
}

/** A fresh token, or null when Turnstile is off or unavailable. Calls are serialised (one widget). */
export function getTurnstileToken(): Promise<string | null> {
  const siteKey = turnstileSiteKey()
  if (!siteKey || typeof window === 'undefined') return Promise.resolve(null)
  const run = async () => {
    const api = await loadScript()
    if (!api) return null
    const w = await ensureWidget(api, siteKey)
    return new Promise<string | null>(resolve => {
      pending = { resolve }
      const timer = window.setTimeout(() => settle(null), 60_000)
      const original = resolve
      pending.resolve = token => { window.clearTimeout(timer); original(token) }
      api.reset(w.id)
      api.execute(w.id)
    })
  }
  const next = queue.then(run, run)
  queue = next.catch(() => null)
  return next.catch(() => null)
}
