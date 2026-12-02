import type { components } from './types'

// Typed API client (TDD section 8). Components never call fetch directly; they use the
// hooks in lib/auth and lib/api/queries, which call these functions.
//
// The access token lives in memory only (never localStorage). The refresh token is an
// HttpOnly cookie the browser sends to /api/auth/* on the API host; it is never readable here.

type Schemas = components['schemas']
export type UserDto = Schemas['UserDto']
export type AuthResponse = Schemas['AuthResponse']
export type RegisterRequest = Schemas['RegisterRequest']
export type UpdateProfileRequest = Schemas['UpdateProfileRequest']

export class ApiError extends Error {
  constructor(message: string, readonly status: number, readonly errors: string[] = []) {
    super(message)
    this.name = 'ApiError'
  }
  /** Login before verification returns 403 with this code. */
  get emailNotVerified() { return this.status === 403 && this.errors.includes('EmailNotVerified') }
}

export function apiBaseUrl(): string {
  return (process.env.NEXT_PUBLIC_API_BASE_URL ||
    (process.env.NODE_ENV === 'development' ? 'http://localhost:5080' : '')).replace(/\/+$/, '')
}

let accessToken: string | null = null
let accessTokenExpiresAt = 0
let refreshInFlight: Promise<AuthResponse | null> | null = null
const listeners = new Set<(session: AuthResponse | null) => void>()

export function onSessionChange(listener: (session: AuthResponse | null) => void) {
  listeners.add(listener)
  return () => { listeners.delete(listener) }
}

export function setSession(session: AuthResponse | null) {
  accessToken = session?.accessToken ?? null
  accessTokenExpiresAt = session?.accessTokenExpiresAt ? Date.parse(session.accessTokenExpiresAt) : 0
  listeners.forEach(l => l(session))
}

export function currentAccessToken() { return accessToken }

type Envelope<T> = { success?: boolean; data?: T | null; message?: string | null; errors?: string[] | null }

async function send<T>(path: string, init: RequestInit & { json?: unknown; auth?: boolean } = {}): Promise<T> {
  const base = apiBaseUrl()
  if (!base) throw new ApiError('Accounts are temporarily unavailable. Please try again later.', 0)
  const headers = new Headers(init.headers)
  headers.set('Accept', 'application/json')
  if (init.json !== undefined) headers.set('Content-Type', 'application/json')
  if (init.auth && accessToken) headers.set('Authorization', `Bearer ${accessToken}`)
  // Cookie-authenticated endpoints need this header (it forces a CORS preflight).
  if (path.startsWith('/api/auth/')) headers.set('X-KV-Client', 'web')

  let response: Response
  try {
    response = await fetch(`${base}${path}`, {
      ...init,
      headers,
      body: init.json !== undefined ? JSON.stringify(init.json) : init.body,
      // The refresh cookie is scoped to /api/auth on the API host.
      credentials: path.startsWith('/api/auth/') ? 'include' : 'omit',
    })
  } catch {
    throw new ApiError('We could not reach KultVibe. Check your connection and try again.', 0)
  }

  const envelope = await response.json().catch(() => null) as Envelope<T> | null
  if (response.ok && envelope?.success !== false) return envelope?.data as T
  const errors = Array.isArray(envelope?.errors) ? envelope!.errors!.filter((e): e is string => typeof e === 'string') : []
  const message = envelope?.message && envelope.message !== 'Validation failed' ? envelope.message : errors[0] ?? 'Something went wrong. Please try again.'
  throw new ApiError(message, response.status, errors)
}

/** Single-flight refresh: concurrent callers share one request, so rotation never races itself. */
export function refreshSession(): Promise<AuthResponse | null> {
  if (!refreshInFlight) {
    refreshInFlight = send<AuthResponse>('/api/auth/refresh', { method: 'POST' })
      .then(session => { setSession(session); return session })
      .catch(error => { if (error instanceof ApiError && error.status === 401) setSession(null); return null })
      .finally(() => { refreshInFlight = null })
  }
  return refreshInFlight
}

/** Authenticated call: refreshes first when the token is about to expire, retries once on 401. */
async function authed<T>(path: string, init: RequestInit & { json?: unknown } = {}): Promise<T> {
  if (!accessToken || Date.now() > accessTokenExpiresAt - 30_000) await refreshSession()
  try {
    return await send<T>(path, { ...init, auth: true })
  } catch (error) {
    if (error instanceof ApiError && error.status === 401 && (await refreshSession())) return send<T>(path, { ...init, auth: true })
    throw error
  }
}

type Message = { message?: string | null }

export const authApi = {
  register: (body: RegisterRequest) => send<Message>('/api/auth/register', { method: 'POST', json: body }),
  verifyOtp: (email: string, code: string) => send<AuthResponse>('/api/auth/verify-otp', { method: 'POST', json: { email, code } }),
  resendOtp: (email: string) => send<Message>('/api/auth/resend-otp', { method: 'POST', json: { email } }),
  login: (email: string, password: string) => send<AuthResponse>('/api/auth/login', { method: 'POST', json: { email, password } }),
  logout: () => send<unknown>('/api/auth/logout', { method: 'POST' }),
  forgotPassword: (email: string) => send<Message>('/api/auth/forgot-password', { method: 'POST', json: { email } }),
  resetPassword: (email: string, code: string, newPassword: string) => send<Message>('/api/auth/reset-password', { method: 'POST', json: { email, code, newPassword } }),
  me: () => authed<UserDto>('/api/auth/me'),
  updateProfile: (body: UpdateProfileRequest) => authed<UserDto>('/api/users/me', { method: 'PATCH', json: body }),
  oauthProviders: () => send<string[]>('/api/auth/oauth/providers'),
  oauthExchange: (code: string) => send<AuthResponse>('/api/auth/oauth/exchange', { method: 'POST', json: { code } }),
  oauthStartUrl: (provider: string, returnTo: string) => `${apiBaseUrl()}/api/auth/oauth/${provider}/start?returnTo=${encodeURIComponent(returnTo)}`,
}
