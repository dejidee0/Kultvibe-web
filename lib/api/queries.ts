'use client'

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api, engineApi, type LeaderboardQuery, type TournamentQuery } from './client'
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

// ---- Prompt 6: tournament engine ----

/** Stages where the bracket or check-in changes minute to minute. */
export const isRunning = (stage: string | null | undefined) => stage === 'Live' || stage === 'CheckIn'

/**
 * The bracket. Signed-in viewers also get pushes through the tournament group; visitors cannot join the
 * hub, so a running bracket refreshes every 20 seconds for them (60 for signed-in viewers, as a fallback).
 */
export function useBracket(id: string, stage: string | null | undefined) {
  const { status } = useSession()
  const running = isRunning(stage)
  return useQuery({
    queryKey: ['bracket', id, status === 'signed-in'],
    queryFn: () => engineApi.bracket(id),
    enabled: status !== 'loading' && !!stage && stage !== 'Draft',
    refetchInterval: running ? (status === 'signed-in' ? 60_000 : 20_000) : false,
    retry: 0,
  })
}

export const useMyTournamentMatches = () => useAccountQuery('tournament-matches', engineApi.myMatches)

export function useMatchRoom(id: string) {
  const { status } = useSession()
  // Timers in the room (response and no-show windows) move without events; a slow refresh keeps them honest.
  return useQuery({ queryKey: ['match', id], queryFn: () => engineApi.room(id), enabled: status === 'signed-in', retry: 0, refetchInterval: 45_000 })
}

export function useMatchEvidence(id: string, enabled: boolean) {
  // Links expire after ten minutes: refresh before that.
  return useQuery({ queryKey: ['match', id, 'evidence'], queryFn: () => engineApi.evidence(id), enabled, refetchInterval: 8 * 60_000 })
}

const matchKeys = [['match'], ['bracket'], ['tournament'], ['me', 'tournament-matches'], ['me', 'tournaments']]
export const useCheckIn = () => useApiMutation((id: string) => engineApi.checkIn(id), [['tournament'], ['bracket'], ['me', 'tournaments']])
export const useRegisterSquad = () => useApiMutation((a: { id: string; teamId: string; memberHandles?: string[] }) => engineApi.registerSquad(a.id, a.teamId, a.memberHandles), [['tournament'], ['tournaments'], ['me', 'tournaments']])
export const useReportReady = () => useApiMutation((id: string) => engineApi.ready(id), matchKeys)
export const useSubmitResult = () => useApiMutation((a: { id: string; scoreFor: number; scoreAgainst: number; evidencePublicIds: string[]; clipUrl?: string }) =>
  engineApi.submit(a.id, { scoreFor: a.scoreFor, scoreAgainst: a.scoreAgainst, evidencePublicIds: a.evidencePublicIds, clipUrl: a.clipUrl || undefined }), matchKeys)
export const useOpenDispute = () => useApiMutation((a: { id: string; reason: string }) => engineApi.dispute(a.id, a.reason), matchKeys)

// Organisations (G1–G8). Keys start with 'org' so engine pushes refresh them.
export const useMyOrgs = () => useAccountQuery('orgs', engineApi.orgs.mine)
function useOrgQuery<T>(slug: string, part: string, fn: () => Promise<T>, enabled = true) {
  const { status } = useSession()
  return useQuery({ queryKey: ['org', slug, part], queryFn: fn, enabled: status === 'signed-in' && !!slug && enabled, retry: 0 })
}
export const useOrgHome = (slug: string) => useOrgQuery(slug, 'home', () => engineApi.orgs.home(slug))
export const useOrgMembers = (slug: string) => useOrgQuery(slug, 'members', () => engineApi.orgs.members(slug))
export const useOrgTournaments = (slug: string) => useOrgQuery(slug, 'tournaments', () => engineApi.orgs.tournaments(slug))
export const useOrgDisputes = (slug: string) => useOrgQuery(slug, 'disputes', () => engineApi.orgs.disputes(slug))
export const useOrgAnalytics = (slug: string) => useOrgQuery(slug, 'analytics', () => engineApi.orgs.analytics(slug))
export function useManageTournament(slug: string, id: string) {
  const { status } = useSession()
  return useQuery({ queryKey: ['org', slug, 'manage', id], queryFn: () => engineApi.orgs.manage(slug, id), enabled: status === 'signed-in' && !!id, retry: 0, refetchInterval: 30_000 })
}

// Referees (H1–H4) and admin (I4).
function useRefereeQuery<T>(part: unknown[], fn: () => Promise<T>, refetchInterval: number | false = false) {
  const { status } = useSession()
  return useQuery({ queryKey: ['referee', ...part], queryFn: fn, enabled: status === 'signed-in', retry: 0, refetchInterval })
}
export const useRefereeQueue = (game?: string) => useRefereeQuery(['queue', game ?? ''], () => engineApi.referee.queue(game), 30_000)
export const useRefereeCases = () => useRefereeQuery(['cases'], engineApi.referee.cases, 30_000)
export const useRefereeHistory = () => useRefereeQuery(['history'], () => engineApi.referee.history())
export const useDisputeDetail = (id: string) => useRefereeQuery(['dispute', id], () => engineApi.referee.dispute(id))
