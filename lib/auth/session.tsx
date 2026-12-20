'use client'

import { QueryClient, QueryClientProvider, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { api, authApi, onSessionChange, refreshSession, setSession, type AuthResponse, type UserDto } from '@/lib/api/client'
import { envAccountsMode, parseAccountsMode, phoneVerificationEnabled, type AccountsMode } from './flags'
import { captureAttribution } from '@/lib/referral'
import { threshold, type StatBlock } from '@/lib/figures'

// Session state for the whole app. The API is the authority: this only mirrors who the
// API says is signed in. A non-secret marker cookie (kv_session=1) on this site lets the
// middleware redirect /dashboard/* before render; it carries no token.

export const SESSION_MARKER = 'kv_session'

type Status = 'disabled' | 'loading' | 'signed-out' | 'signed-in'
type SessionValue = { status: Status; user: UserDto | null; signIn: (session: AuthResponse) => void; signOut: () => Promise<void> }

const SessionContext = createContext<SessionValue>({ status: 'disabled', user: null, signIn: () => {}, signOut: async () => {} })

function setMarker(on: boolean) {
  if (typeof document === 'undefined') return
  const secure = location.protocol === 'https:' ? '; Secure' : ''
  document.cookie = on
    ? `${SESSION_MARKER}=1; Path=/; Max-Age=${7 * 24 * 3600}; SameSite=Lax${secure}`
    : `${SESSION_MARKER}=; Path=/; Max-Age=0; SameSite=Lax${secure}`
}

/** Runtime switches from the API (accounts mode, phone step). Cached 30 seconds, like the API response. */
export function usePublicConfig() {
  return useQuery({ queryKey: ['public-config'], queryFn: api.publicConfig, staleTime: 30_000, retry: 1, refetchOnWindowFocus: true })
}

/** The admin-set display threshold for a public stat block (defaults while the config loads or fails). */
export function useStatThreshold(block: StatBlock): number {
  const config = usePublicConfig()
  return threshold(config.data?.statThresholds, block)
}

/** Tournament formats organisers may pick. Single elimination is always on. */
export function useEnabledFormats(): string[] {
  const config = usePublicConfig()
  return config.data?.enabledFormats?.length ? config.data.enabledFormats : ['SingleElimination']
}

/** Closed, Preview or Open. Falls back to NEXT_PUBLIC_ACCOUNTS_OPEN only if the API cannot be reached. */
export function useAccountsMode(): { mode: AccountsMode; ready: boolean } {
  const config = usePublicConfig()
  const mode = parseAccountsMode(config.data?.accountsMode)
  if (mode) return { mode, ready: true }
  return { mode: envAccountsMode(), ready: config.isError }
}

/** The phone step shows when the API says phone verification is on (env var as fallback). */
export function usePhoneVerification(): boolean {
  const config = usePublicConfig()
  return config.data ? config.data.phoneVerification : phoneVerificationEnabled()
}

function SessionProvider({ children }: { children: ReactNode }) {
  const { mode, ready } = useAccountsMode()
  const enabled = ready && mode !== 'Closed'
  const queryClient = useQueryClient()
  const [status, setStatus] = useState<Status>('loading')
  const [user, setUser] = useState<UserDto | null>(null)
  const signedIn = useRef(false)

  useEffect(() => {
    if (!ready) return
    if (!enabled) { setStatus('disabled'); return }
    setStatus(current => (current === 'disabled' ? 'loading' : current))
    const off = onSessionChange(session => {
      setUser(session?.user ?? null)
      setStatus(session ? 'signed-in' : 'signed-out')
      setMarker(!!session)
      // Drop cached account data on a real sign-out only. A visitor's silent refresh failing (401) must not
      // clear the cache: that silently cancels public reads in flight, and a live bracket would stay loading.
      if (!session && signedIn.current) queryClient.clear()
      signedIn.current = !!session
    })
    // Silent refresh on load restores the session from the HttpOnly cookie.
    refreshSession().then(session => { if (!session) { setStatus('signed-out'); setMarker(false) } })
    return off
  }, [enabled, ready, queryClient])

  // Refresh a minute before the 15-minute access token expires.
  useEffect(() => {
    if (status !== 'signed-in') return
    const timer = setInterval(() => { void refreshSession() }, 13 * 60 * 1000)
    return () => clearInterval(timer)
  }, [status])

  const value = useMemo<SessionValue>(() => ({
    status,
    user,
    signIn: session => setSession(session),
    signOut: async () => {
      try { await authApi.logout() } catch { /* the cookie may already be gone */ }
      setSession(null)
    },
  }), [status, user])

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>
}

export function AppProviders({ children }: { children: ReactNode }) {
  useEffect(() => { captureAttribution(window.location.search) }, [])
  const [client] = useState(() => new QueryClient({ defaultOptions: { queries: { retry: 1, staleTime: 30_000, refetchOnWindowFocus: false } } }))
  return (
    <QueryClientProvider client={client}>
      <SessionProvider>{children}</SessionProvider>
    </QueryClientProvider>
  )
}

export function useSession() {
  return useContext(SessionContext)
}

/** The signed-in user from the API (TanStack Query cache). */
export function useMe() {
  const { status } = useSession()
  return useQuery({ queryKey: ['me'], queryFn: authApi.me, enabled: status === 'signed-in' })
}

export function useUpdateProfile() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: authApi.updateProfile,
    onSuccess: user => queryClient.setQueryData(['me'], user),
  })
}

export function useOAuthProviders() {
  const { mode, ready } = useAccountsMode()
  return useQuery({ queryKey: ['oauth-providers'], queryFn: authApi.oauthProviders, enabled: ready && mode === 'Open', staleTime: 5 * 60_000, retry: 0 })
}
