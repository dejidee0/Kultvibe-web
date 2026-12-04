'use client'

import { QueryClient, QueryClientProvider, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { authApi, onSessionChange, refreshSession, setSession, type AuthResponse, type UserDto } from '@/lib/api/client'
import { accountsOpen } from './flags'
import { captureAttribution } from '@/lib/referral'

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

function SessionProvider({ children }: { children: ReactNode }) {
  const enabled = accountsOpen()
  const queryClient = useQueryClient()
  const [status, setStatus] = useState<Status>(enabled ? 'loading' : 'disabled')
  const [user, setUser] = useState<UserDto | null>(null)

  useEffect(() => {
    if (!enabled) return
    const off = onSessionChange(session => {
      setUser(session?.user ?? null)
      setStatus(session ? 'signed-in' : 'signed-out')
      setMarker(!!session)
      if (!session) queryClient.clear()
    })
    // Silent refresh on load restores the session from the HttpOnly cookie.
    refreshSession().then(session => { if (!session) { setStatus('signed-out'); setMarker(false) } })
    return off
  }, [enabled, queryClient])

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
  return useQuery({ queryKey: ['oauth-providers'], queryFn: authApi.oauthProviders, enabled: accountsOpen(), staleTime: 5 * 60_000, retry: 0 })
}
