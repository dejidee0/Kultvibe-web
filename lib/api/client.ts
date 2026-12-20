import { getTurnstileToken, needsTurnstile, TURNSTILE_HEADER } from '@/lib/security/turnstile'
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
/** The API always sends every property (nulls included); the generator marks them optional. */
type Strict<T> = [T] extends [(infer U)[] | null | undefined] ? Strict<U>[] : T extends object ? { [K in keyof T]-?: Strict<T[K]> } : T
export type PlayerRef = Strict<Schemas['PlayerRefDto']>
export type LeaderboardRow = Strict<Schemas['LeaderboardRowDto']>
export type CityRivalry = Strict<Schemas['CityRivalryDto']>
export type Recruiter = Strict<Schemas['RecruiterDto']>
export type RankTier = Strict<Schemas['RankTierDto']>
export type RankSummary = Strict<Schemas['RankSummaryDto']>
export type GameRating = Strict<Schemas['GameRatingDto']>
export type MyRanks = Strict<Schemas['MyRanksDto']>
export type Streak = Strict<Schemas['StreakDto']>
export type MatchSummary = Strict<Schemas['MatchSummaryDto']>
export type TournamentItem = Strict<Schemas['TournamentListItemDto']>
export type TournamentDetail = Strict<Schemas['TournamentDetailDto']>
export type MyTournament = Strict<Schemas['MyTournamentDto']>
export type Achievement = Strict<Schemas['AchievementDto']>
export type ReferralSummary = Strict<Schemas['ReferralSummaryDto']>
export type TeamSummary = Strict<Schemas['TeamSummaryDto']>
export type Team = Strict<Schemas['TeamDto']>
export type TeamInvite = Strict<Schemas['TeamInviteDto']>
export type NotificationItem = Strict<Schemas['NotificationDto']>
export type PublicProfile = Strict<Schemas['PublicProfileDto']>
export type SearchResult = Strict<Schemas['SearchResultDto']>
export type AvatarSignature = Strict<Schemas['AvatarUploadSignatureDto']>
export type SaveTournamentRequest = Schemas['SaveTournamentRequest']
export type RecordMatchRequest = Schemas['RecordMatchRequest']
export type AdminUser = Strict<Schemas['AdminUserDto']>
export type SourceRow = Strict<Schemas['SourceBreakdownRowDto']>
export type FoundingSettings = Strict<Schemas['FoundingSettingsDto']>
export type AccountsSettings = Strict<Schemas['AccountsSettingsDto']>
export type PublicConfig = Strict<Schemas['PublicConfigDto']>
export type MfaStatus = Strict<Schemas['MfaStatusDto']>
export type MfaEnrolment = Strict<Schemas['MfaEnrolmentDto']>
export type MfaSessionResponse = Strict<Schemas['MfaSessionResponse']>
export type SecuritySettings = Strict<Schemas['SecuritySettingsDto']>
export type DisplayThreshold = Strict<Schemas['DisplayThresholdDto']>
export type TournamentPlacement = Strict<Schemas['TournamentPlacementDto']>
export type PlayerPlacement = Strict<Schemas['PlayerPlacementDto']>
// Prompt 6: tournament engine (brackets, match rooms, disputes, organisations, referees).
export type EntryRef = Strict<Schemas['EntryRefDto']>
export type Bracket = Strict<Schemas['BracketDto']>
export type BracketMatch = Strict<Schemas['BracketMatchDto']>
export type Standing = Strict<Schemas['StandingDto']>
export type MatchRoom = Strict<Schemas['MatchRoomDto']>
export type Submission = Strict<Schemas['SubmissionDto']>
export type Evidence = Strict<Schemas['EvidenceDto']>
export type MatchFlag = Strict<Schemas['MatchFlagDto']>
export type MyMatch = Strict<Schemas['MyMatchDto']>
export type EvidenceSignature = Strict<Schemas['EvidenceUploadSignatureDto']>
export type DisputeRow = Strict<Schemas['DisputeRowDto']>
export type DisputeDetail = Strict<Schemas['DisputeDetailDto']>
export type RefereeQueue = Strict<Schemas['RefereeQueueDto']>
export type Referee = Strict<Schemas['RefereeDto']>
export type Organisation = Strict<Schemas['OrganisationDto']>
export type OrgHome = Strict<Schemas['OrgHomeDto']>
export type OrgMember = Strict<Schemas['OrgMemberDto']>
export type OrgTournamentRow = Strict<Schemas['OrgTournamentRowDto']>
export type ManageTournament = Strict<Schemas['ManageTournamentDto']>
export type OrgAnalytics = Strict<Schemas['OrgAnalyticsDto']>
export type SaveOrganisationRequest = Schemas['SaveOrganisationRequest']
export type SaveOrgTournamentRequest = Schemas['SaveOrgTournamentRequest']
export type RuleDisputeRequest = Schemas['RuleDisputeRequest']
export type SubmitResultRequest = Schemas['SubmitResultRequest']
export type SetRefereeRequest = Schemas['SetRefereeRequest']
export type AccountsMode = 'Closed' | 'Preview' | 'Open'
export type Paged<T> = { items: T[]; total: number; page: number; pageSize: number; totalPages: number }

export class ApiError extends Error {
  constructor(message: string, readonly status: number, readonly errors: string[] = []) {
    super(message)
    this.name = 'ApiError'
  }
  /** Admin and referee screens return 403 with this code until the authenticator code is confirmed (12 hours). */
  get mfaRequired() { return this.status === 403 && this.errors.includes('MfaRequired') }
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
  // Bot check on signup, sign-in and code requests (only when Turnstile is switched on).
  if (needsTurnstile(init.method ?? 'GET', path)) {
    const token = await getTurnstileToken()
    if (token) headers.set(TURNSTILE_HEADER, token)
  }

  let response: Response
  try {
    response = await fetch(`${base}${path}`, {
      ...init,
      headers,
      body: init.json !== undefined ? JSON.stringify(init.json) : init.body,
      // The refresh cookie (__Host-kv_refresh, SameSite=Strict) is only needed by the /api/auth endpoints.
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

/** Authenticated download (CSV): same refresh rules as authed, returns the body as a Blob. */
async function authedBlob(path: string): Promise<Blob> {
  const base = apiBaseUrl()
  if (!accessToken || Date.now() > accessTokenExpiresAt - 30_000) await refreshSession()
  const get = () => fetch(`${base}${path}`, { headers: { Authorization: `Bearer ${accessToken ?? ''}` }, credentials: 'omit' })
  let response: Response
  try {
    response = await get()
    if (response.status === 401 && (await refreshSession())) response = await get()
  } catch {
    throw new ApiError('We could not reach KultVibe. Check your connection and try again.', 0)
  }
  if (!response.ok) throw new ApiError(response.status === 403 ? 'Admins only.' : 'Download failed. Please try again.', response.status)
  return response.blob()
}

type Message = { message?: string | null }

export const authApi = {
  register: (body: RegisterRequest) => send<Message>('/api/auth/register', { method: 'POST', json: body }),
  verifyOtp: (email: string, code: string) => send<AuthResponse>('/api/auth/verify-otp', { method: 'POST', json: { email, code } }),
  resendOtp: (email: string) => send<Message>('/api/auth/resend-otp', { method: 'POST', json: { email } }),
  login: (email: string, password: string) => send<AuthResponse>('/api/auth/login', { method: 'POST', json: { email, password } }),
  logout: () => send<unknown>('/api/auth/logout', { method: 'POST' }),
  /** Every device: all refresh tokens and every access token issued so far stop working. */
  signOutEverywhere: () => authed<unknown>('/api/auth/sessions/revoke-all', { method: 'POST' }),
  changePassword: (currentPassword: string, newPassword: string) => authed<Message>('/api/users/me/password', { method: 'POST', json: { currentPassword, newPassword } }),
  mfa: {
    status: () => authed<MfaStatus>('/api/auth/mfa'),
    enroll: () => authed<MfaEnrolment>('/api/auth/mfa/enroll', { method: 'POST' }),
    confirm: (code: string) => authed<MfaSessionResponse>('/api/auth/mfa/enroll/confirm', { method: 'POST', json: { code } }),
    verify: (code: string) => authed<MfaSessionResponse>('/api/auth/mfa/verify', { method: 'POST', json: { code } }),
    newRecoveryCodes: (code: string) => authed<MfaSessionResponse>('/api/auth/mfa/recovery-codes', { method: 'POST', json: { code } }),
  },
  forgotPassword: (email: string) => send<Message>('/api/auth/forgot-password', { method: 'POST', json: { email } }),
  resetPassword: (email: string, code: string, newPassword: string) => send<Message>('/api/auth/reset-password', { method: 'POST', json: { email, code, newPassword } }),
  me: () => authed<UserDto>('/api/auth/me'),
  updateProfile: (body: UpdateProfileRequest) => authed<UserDto>('/api/users/me', { method: 'PATCH', json: body }),
  oauthProviders: () => send<string[]>('/api/auth/oauth/providers'),
  oauthExchange: (code: string) => send<AuthResponse>('/api/auth/oauth/exchange', { method: 'POST', json: { code } }),
  oauthStartUrl: (provider: string, returnTo: string) => `${apiBaseUrl()}/api/auth/oauth/${provider}/start?returnTo=${encodeURIComponent(returnTo)}`,
}

/** Public read that also sends the token when there is one (e.g. "am I registered?"). */
function maybeAuthed<T>(path: string): Promise<T> {
  return accessToken ? authed<T>(path) : send<T>(path)
}

/** Builds a query string, skipping empty values. */
export function qs(params: Record<string, string | number | boolean | null | undefined>): string {
  const search = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) if (value !== undefined && value !== null && value !== '') search.set(key, String(value))
  const text = search.toString()
  return text ? `?${text}` : ''
}

const id = encodeURIComponent

export type LeaderboardQuery = { scope?: 'global' | 'region' | 'city'; region?: string; city?: string; period?: 'weekly' | 'monthly' | 'all'; game?: string; page?: number; pageSize?: number }
export type TournamentQuery = { game?: string; format?: string; status?: string; city?: string; page?: number; pageSize?: number }

/** Phase 2 endpoints. Public reads work while accounts are closed; the rest need a session. */
export const api = {
  leaderboard: (q: LeaderboardQuery) => send<Paged<LeaderboardRow>>(`/api/leaderboards${qs(q)}`),
  cityRivalry: () => send<CityRivalry>('/api/leaderboards/cities'),
  recruiters: (page = 1, pageSize = 20) => send<Paged<Recruiter>>(`/api/leaderboards/recruiters${qs({ page, pageSize })}`),
  tiers: () => send<RankTier[]>('/api/leaderboards/tiers'),
  publicConfig: () => send<PublicConfig>('/api/public/config'),
  featuredTournament: () => send<TournamentItem | null>('/api/tournaments/featured'),
  tournaments: (q: TournamentQuery) => send<Paged<TournamentItem>>(`/api/tournaments${qs(q)}`),
  tournament: (tournamentId: string) => maybeAuthed<TournamentDetail>(`/api/tournaments/${id(tournamentId)}`),
  register: (tournamentId: string) => authed<TournamentDetail>(`/api/tournaments/${id(tournamentId)}/registration`, { method: 'POST' }),
  withdraw: (tournamentId: string) => authed<unknown>(`/api/tournaments/${id(tournamentId)}/registration`, { method: 'DELETE' }),
  player: (handle: string) => send<PublicProfile>(`/api/players/${id(handle)}`),
  search: (q: string, type?: string) => send<SearchResult>(`/api/search${qs({ q, type, pageSize: 5 })}`),

  myRanks: () => authed<MyRanks>('/api/users/me/ranks'),
  myMatches: () => authed<MatchSummary[]>('/api/users/me/matches'),
  myTournaments: () => authed<MyTournament[]>('/api/users/me/tournaments'),
  myAchievements: () => authed<Achievement[]>('/api/users/me/achievements'),
  myReferrals: () => authed<ReferralSummary>('/api/users/me/referrals'),
  myTeams: () => authed<TeamSummary[]>('/api/users/me/teams'),
  myInvites: () => authed<TeamInvite[]>('/api/users/me/team-invites'),
  avatarSignature: () => authed<AvatarSignature>('/api/users/me/avatar/signature', { method: 'POST' }),
  confirmAvatar: (publicId: string) => authed<string>('/api/users/me/avatar', { method: 'PUT', json: { publicId } }),
  removeAvatar: () => authed<unknown>('/api/users/me/avatar', { method: 'DELETE' }),
  startPhone: (phone: string) => authed<Message>('/api/users/me/phone', { method: 'POST', json: { phone } }),
  confirmPhone: (code: string) => authed<UserDto>('/api/users/me/phone/verify', { method: 'POST', json: { code } }),
  exportData: () => authed<unknown>('/api/users/me/export'),
  deleteAccount: () => authed<unknown>('/api/users/me', { method: 'DELETE' }),

  notifications: (page = 1) => authed<Paged<NotificationItem>>(`/api/notifications${qs({ page, pageSize: 50 })}`),
  unreadCount: () => authed<{ unread: number }>('/api/notifications/unread-count'),
  markRead: (notificationId: string) => authed<unknown>(`/api/notifications/${id(notificationId)}/read`, { method: 'POST' }),
  markAllRead: () => authed<unknown>('/api/notifications/read-all', { method: 'POST' }),
  clearNotification: (notificationId: string) => authed<unknown>(`/api/notifications/${id(notificationId)}`, { method: 'DELETE' }),

  team: (teamId: string) => authed<Team>(`/api/teams/${id(teamId)}`),
  createTeam: (body: { name: string; tag?: string; game?: string }) => authed<Team>('/api/teams', { method: 'POST', json: body }),
  inviteToTeam: (teamId: string, handle: string) => authed<TeamInvite>(`/api/teams/${id(teamId)}/invites`, { method: 'POST', json: { handle } }),
  leaveTeam: (teamId: string) => authed<unknown>(`/api/teams/${id(teamId)}/leave`, { method: 'POST' }),
  answerInvite: (inviteId: string, accept: boolean) => authed<Team>(`/api/team-invites/${id(inviteId)}/${accept ? 'accept' : 'decline'}`, { method: 'POST' }),

  admin: {
    createTournament: (body: SaveTournamentRequest) => authed<TournamentDetail>('/api/admin/tournaments', { method: 'POST', json: body }),
    updateTournament: (tournamentId: string, body: SaveTournamentRequest) => authed<TournamentDetail>(`/api/admin/tournaments/${id(tournamentId)}`, { method: 'PUT', json: body }),
    recordMatch: (body: RecordMatchRequest) => authed<MatchSummary>('/api/admin/matches', { method: 'POST', json: body }),
    reverseMatch: (matchId: string, reason: string) => authed<MatchSummary>(`/api/admin/matches/${id(matchId)}/reverse`, { method: 'POST', json: { reason } }),
    matches: (tournamentId?: string) => authed<Paged<MatchSummary>>(`/api/admin/matches${qs({ tournamentId, pageSize: 50 })}`),
    users: (q: string, page = 1) => authed<Paged<AdminUser>>(`/api/admin/users${qs({ q, page, pageSize: 25 })}`),
    addRole: (userId: string, role: string) => authed<AdminUser>(`/api/admin/users/${id(userId)}/roles`, { method: 'POST', json: { role } }),
    removeRole: (userId: string, role: string) => authed<AdminUser>(`/api/admin/users/${id(userId)}/roles/${id(role)}`, { method: 'DELETE' }),
    sources: () => authed<SourceRow[]>('/api/admin/signups/sources'),
    founding: () => authed<FoundingSettings>('/api/admin/settings/founding-members'),
    saveFounding: (limit: number) => authed<FoundingSettings>('/api/admin/settings/founding-members', { method: 'PUT', json: { limit } }),
    accounts: () => authed<AccountsSettings>('/api/admin/settings/accounts'),
    security: () => authed<SecuritySettings>('/api/admin/settings/security'),
    saveSecurity: (body: Partial<Omit<SecuritySettings, 'smsSentToday'>>) => authed<SecuritySettings>('/api/admin/settings/security', { method: 'PUT', json: body }),
    /** Public stat block thresholds (Prompt 6, G). */
    display: () => authed<DisplayThreshold[]>('/api/admin/settings/display'),
    saveDisplay: (values: Record<string, number>) => authed<DisplayThreshold[]>('/api/admin/settings/display', { method: 'PUT', json: { values } }),
    saveAccounts: (body: { mode?: AccountsMode; previewAllowList?: string[] }) => authed<AccountsSettings>('/api/admin/settings/accounts', { method: 'PUT', json: body }),
    tournament: (tournamentId: string) => authed<TournamentDetail>(`/api/admin/tournaments/${id(tournamentId)}`),
    markPlaces: (tournamentId: string, body: { firstHandle: string; secondHandle?: string; thirdHandle?: string }) => authed<TournamentDetail>(`/api/admin/tournaments/${id(tournamentId)}/places`, { method: 'POST', json: body }),
    sponsorLogoSignature: (tournamentId: string) => authed<AvatarSignature>(`/api/admin/tournaments/${id(tournamentId)}/sponsor-logo/signature`, { method: 'POST' }),
    confirmSponsorLogo: (tournamentId: string, publicId: string) => authed<TournamentDetail>(`/api/admin/tournaments/${id(tournamentId)}/sponsor-logo`, { method: 'PUT', json: { publicId } }),
    removeSponsorLogo: (tournamentId: string) => authed<TournamentDetail>(`/api/admin/tournaments/${id(tournamentId)}/sponsor-logo`, { method: 'DELETE' }),
    /** CSV as a Blob (admin only); the caller saves it. */
    registrationsCsv: (tournamentId: string) => authedBlob(`/api/admin/tournaments/${id(tournamentId)}/registrations.csv`),
  },
}

/** A per-browser id sent with result submissions (anti-cheat: same-device flags for referees). Not a secret. */
export function deviceId(): string {
  const key = 'kv-device'
  try {
    const existing = window.localStorage.getItem(key)
    if (existing && /^[A-Za-z0-9_-]{8,128}$/.test(existing)) return existing
    const fresh = crypto.randomUUID().replace(/-/g, '')
    window.localStorage.setItem(key, fresh)
    return fresh
  } catch {
    return 'unavailable'
  }
}

const orgPath = (slug: string) => `/api/orgs/${id(slug)}`
const orgTournament = (slug: string, tournamentId: string) => `${orgPath(slug)}/tournaments/${id(tournamentId)}`
const post = <T>(path: string, json?: unknown) => authed<T>(path, { method: 'POST', json })

/** Prompt 6 tournament engine endpoints. */
export const engineApi = {
  /** Public: anyone can watch a published bracket. Signed-in viewers also get their own entry highlighted. */
  bracket: (tournamentId: string) => maybeAuthed<Bracket>(`/api/tournaments/${id(tournamentId)}/bracket`),
  checkIn: (tournamentId: string) => post<TournamentDetail>(`/api/tournaments/${id(tournamentId)}/check-in`),
  registerSquad: (tournamentId: string, teamId: string, memberHandles?: string[]) => post<TournamentDetail>(`/api/tournaments/${id(tournamentId)}/entries`, { teamId, memberHandles }),
  myMatches: () => authed<MyMatch[]>('/api/users/me/tournament-matches'),

  room: (matchId: string) => authed<MatchRoom>(`/api/matches/${id(matchId)}`),
  ready: (matchId: string) => post<MatchRoom>(`/api/matches/${id(matchId)}/ready`),
  evidenceSignature: (matchId: string) => post<EvidenceSignature>(`/api/matches/${id(matchId)}/evidence/signature`),
  submit: (matchId: string, body: SubmitResultRequest) =>
    authed<MatchRoom>(`/api/matches/${id(matchId)}/result`, { method: 'POST', json: body, headers: { 'X-Device-Id': deviceId() } }),
  dispute: (matchId: string, reason: string) => post<MatchRoom>(`/api/matches/${id(matchId)}/dispute`, { reason }),
  evidence: (matchId: string) => authed<Evidence[]>(`/api/matches/${id(matchId)}/evidence`),

  orgs: {
    apply: (body: SaveOrganisationRequest) => post<Organisation>('/api/orgs', body),
    mine: () => authed<Organisation[]>('/api/orgs/mine'),
    home: (slug: string) => authed<OrgHome>(orgPath(slug)),
    update: (slug: string, body: SaveOrganisationRequest) => authed<Organisation>(orgPath(slug), { method: 'PUT', json: body }),
    archive: (slug: string) => post<Organisation>(`${orgPath(slug)}/archive`),
    logoSignature: (slug: string) => post<AvatarSignature>(`${orgPath(slug)}/logo/signature`),
    confirmLogo: (slug: string, publicId: string) => authed<Organisation>(`${orgPath(slug)}/logo`, { method: 'PUT', json: { publicId } }),
    members: (slug: string) => authed<OrgMember[]>(`${orgPath(slug)}/members`),
    addMember: (slug: string, handle: string, role: string) => post<OrgMember[]>(`${orgPath(slug)}/members`, { handle, role }),
    removeMember: (slug: string, userId: string) => authed<OrgMember[]>(`${orgPath(slug)}/members/${id(userId)}`, { method: 'DELETE' }),
    tournaments: (slug: string) => authed<OrgTournamentRow[]>(`${orgPath(slug)}/tournaments`),
    createTournament: (slug: string, body: SaveOrgTournamentRequest) => post<ManageTournament>(`${orgPath(slug)}/tournaments`, body),
    updateTournament: (slug: string, tournamentId: string, body: SaveOrgTournamentRequest) => authed<ManageTournament>(orgTournament(slug, tournamentId), { method: 'PUT', json: body }),
    manage: (slug: string, tournamentId: string) => authed<ManageTournament>(orgTournament(slug, tournamentId)),
    /** Run-day actions: publish, close-registration, check-in/open, go-live, prize-paid. */
    run: (slug: string, tournamentId: string, action: 'publish' | 'close-registration' | 'check-in/open' | 'go-live' | 'prize-paid') =>
      post<ManageTournament>(`${orgTournament(slug, tournamentId)}/${action}`),
    cancel: (slug: string, tournamentId: string, reason: string) => post<ManageTournament>(`${orgTournament(slug, tournamentId)}/cancel`, { reason }),
    forceCheckIn: (slug: string, tournamentId: string, entryId: string) => post<ManageTournament>(`${orgTournament(slug, tournamentId)}/entries/${id(entryId)}/check-in`),
    walkover: (slug: string, tournamentId: string, matchId: string, winnerEntryId: string) =>
      post<ManageTournament>(`${orgTournament(slug, tournamentId)}/matches/${id(matchId)}/walkover`, { winnerEntryId }),
    doubleDisqualify: (slug: string, tournamentId: string, matchId: string) => post<ManageTournament>(`${orgTournament(slug, tournamentId)}/matches/${id(matchId)}/double-disqualify`),
    disputes: (slug: string, page = 1) => authed<Paged<DisputeRow>>(`${orgPath(slug)}/disputes${qs({ page, pageSize: 50 })}`),
    analytics: (slug: string) => authed<OrgAnalytics>(`${orgPath(slug)}/analytics`),
  },

  referee: {
    queue: (game?: string) => authed<RefereeQueue>(`/api/referee/queue${qs({ game })}`),
    cases: () => authed<DisputeRow[]>('/api/referee/cases'),
    history: (page = 1) => authed<Paged<DisputeRow>>(`/api/referee/history${qs({ page, pageSize: 50 })}`),
    dispute: (disputeId: string) => authed<DisputeDetail>(`/api/referee/disputes/${id(disputeId)}`),
    claim: (disputeId: string) => post<DisputeDetail>(`/api/referee/disputes/${id(disputeId)}/claim`),
    rule: (disputeId: string, body: RuleDisputeRequest) => post<DisputeDetail>(`/api/referee/disputes/${id(disputeId)}/ruling`, body),
  },

  admin: {
    organisations: (status?: string, page = 1) => authed<Paged<Organisation>>(`/api/admin/organisations${qs({ status, page, pageSize: 50 })}`),
    approve: (orgId: string) => post<Organisation>(`/api/admin/organisations/${id(orgId)}/approve`),
    reject: (orgId: string, note?: string) => post<Organisation>(`/api/admin/organisations/${id(orgId)}/reject`, { note }),
    referees: () => authed<Referee[]>('/api/admin/referees'),
    setReferee: (body: SetRefereeRequest) => authed<Referee>('/api/admin/referees', { method: 'PUT', json: body }),
    revokeReferee: (userId: string) => authed<unknown>(`/api/admin/referees/${id(userId)}`, { method: 'DELETE' }),
    disputes: (status?: string, page = 1) => authed<Paged<DisputeRow>>(`/api/admin/disputes${qs({ status, page, pageSize: 50 })}`),
    assign: (disputeId: string, refereeHandle: string) => post<DisputeRow>(`/api/admin/disputes/${id(disputeId)}/assign`, { refereeHandle }),
  },
}

/**
 * Signed upload straight to Cloudinary (the API signs; the file never passes through it).
 * Checks type and size first so the user gets a clear message. Returns the uploaded public id.
 */
export async function uploadSigned(file: File, sig: AvatarSignature & { type?: string | null; phash?: string | null }): Promise<string> {
  const formats = (sig.allowedFormats ?? 'jpg,jpeg,png,webp').split(',')
  const ext = file.type.split('/')[1]?.replace('jpeg', 'jpg') ?? ''
  if (!formats.includes(ext) && !(ext === 'jpg' && formats.includes('jpeg'))) throw new Error('Use a JPG, PNG or WebP image.')
  if (file.size > sig.maxBytes) throw new Error(`That image is too big. The limit is ${Math.max(1, Math.round(sig.maxBytes / 1024 / 1024))} MB.`)
  const form = new FormData()
  form.set('file', file)
  form.set('api_key', sig.apiKey ?? '')
  form.set('timestamp', String(sig.timestamp))
  form.set('signature', sig.signature ?? '')
  form.set('folder', sig.folder ?? '')
  form.set('public_id', sig.publicId ?? '')
  form.set('allowed_formats', sig.allowedFormats ?? '')
  // Signed by the API: Cloudinary re-encodes the image on upload, which removes EXIF and GPS data.
  if (sig.transformation) form.set('transformation', sig.transformation)
  // Match evidence: private (authenticated) delivery and a perceptual hash for duplicate checks; both are signed.
  if (sig.type) form.set('type', sig.type)
  if (sig.phash) form.set('phash', sig.phash)
  let uploaded: Response
  try { uploaded = await fetch(sig.uploadUrl ?? '', { method: 'POST', body: form }) } catch { throw new Error('The upload did not go through. Check your connection.') }
  if (!uploaded.ok) throw new Error('The upload did not go through. Try another image.')
  const result = await uploaded.json().catch(() => ({})) as { public_id?: string }
  return result.public_id ?? `${sig.folder}/${sig.publicId}`
}
