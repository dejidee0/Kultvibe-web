'use client'

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api, type LeaderboardQuery, type TournamentQuery } from './client'
import { useSession } from '@/lib/auth/session'

// TanStack Query hooks for the Phase 2 endpoints. Components use these, never fetch.

/** Public reads: available whether or not accounts are open. */
export const useLeaderboard = (q: LeaderboardQuery) => useQuery({ queryKey: ['leaderboard', q], queryFn: () => api.leaderboard(q) })
export const useCityRivalry = () => useQuery({ queryKey: ['city-rivalry'], queryFn: api.cityRivalry })
export const useRecruiters = () => useQuery({ queryKey: ['recruiters'], queryFn: () => api.recruiters() })
export const useTiers = () => useQuery({ queryKey: ['tiers'], queryFn: api.tiers, staleTime: 60 * 60_000 })
export const useTournaments = (q: TournamentQuery) => useQuery({ queryKey: ['tournaments', q], queryFn: () => api.tournaments(q) })
/** The admin-featured tournament (homepage banner); null while none is featured. */
export const useFeaturedTournament = () => useQuery({ queryKey: ['tournaments', 'featured'], queryFn: api.featuredTournament, staleTime: 30_000 })
export const usePlayer = (handle: string) => useQuery({ queryKey: ['player', handle.toLowerCase()], queryFn: () => api.player(handle), retry: 0 })
export const useSearch = (q: string) => useQuery({ queryKey: ['search', q], queryFn: () => api.search(q), enabled: q.trim().length >= 2, staleTime: 60_000 })

export function useTournament(id: string) {
  const { status } = useSession()
  // Refetch once signed in so "isRegistered" reflects this user.
  return useQuery({ queryKey: ['tournament', id, status === 'signed-in'], queryFn: () => api.tournament(id), retry: 0, enabled: status !== 'loading' })
}

/** Account reads: only run with a session. */
function useAccountQuery<T>(key: string, fn: () => Promise<T>) {
  const { status } = useSession()
  return useQuery({ queryKey: ['me', key], queryFn: fn, enabled: status === 'signed-in' })
}
export const useMyRanks = () => useAccountQuery('ranks', api.myRanks)
export const useMyMatches = () => useAccountQuery('matches', api.myMatches)
export const useMyTournaments = () => useAccountQuery('tournaments', api.myTournaments)
export const useMyAchievements = () => useAccountQuery('achievements', api.myAchievements)
export const useMyReferrals = () => useAccountQuery('referrals', api.myReferrals)
export const useMyTeams = () => useAccountQuery('teams', api.myTeams)
export const useMyInvites = () => useAccountQuery('team-invites', api.myInvites)
export const useNotifications = () => useAccountQuery('notifications', () => api.notifications())
export const useUnreadCount = () => useAccountQuery('unread', api.unreadCount)

export function useTeam(id: string | null) {
  const { status } = useSession()
  return useQuery({ queryKey: ['team', id], queryFn: () => api.team(id!), enabled: status === 'signed-in' && !!id })
}

/** Mutation that refreshes the given query prefixes afterwards. */
export function useApiMutation<A, R>(fn: (arg: A) => Promise<R>, invalidate: unknown[][]) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: fn,
    onSuccess: () => Promise.all(invalidate.map(queryKey => client.invalidateQueries({ queryKey }))),
  })
}

export const useRegisterForTournament = () => useApiMutation((id: string) => api.register(id), [['tournament'], ['tournaments'], ['me', 'tournaments']])
export const useWithdrawFromTournament = () => useApiMutation((id: string) => api.withdraw(id), [['tournament'], ['tournaments'], ['me', 'tournaments']])
export const useMarkRead = () => useApiMutation((id: string) => api.markRead(id), [['me', 'notifications'], ['me', 'unread']])
export const useMarkAllRead = () => useApiMutation(() => api.markAllRead(), [['me', 'notifications'], ['me', 'unread']])
export const useClearNotification = () => useApiMutation((id: string) => api.clearNotification(id), [['me', 'notifications'], ['me', 'unread']])
