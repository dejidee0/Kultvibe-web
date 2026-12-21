'use client'

import { useQueryClient, type QueryClient } from '@tanstack/react-query'
import { useEffect } from 'react'
import { toast } from '@/components/ui/Toast'
import { useSession } from '@/lib/auth/session'
import { apiBaseUrl, currentAccessToken, refreshSession, type NotificationItem } from './client'

// SignalR bridge (/hubs/kultvibe). The API puts each connection in its user:{id} group and
// pushes NotificationReceived and MatchConfirmed; we refresh the matching queries.
// Prompt 6: pages also join scoped groups (tournament:{id}, match:{id}, referees, dispute:{id}) through
// hub methods; the server authorises every join. Loaded only when signed in, and the library is
// imported lazily so it never ships to visitors. Visitors (and anyone whose join is refused) poll instead.

type Hub = import('@microsoft/signalr').HubConnection
export type RealtimeGroup = 'Tournament' | 'Match' | 'Referees' | 'Dispute'

let hub: Hub | null = null
/** Group key ("Tournament:{id}") → number of mounted pages that want it. */
const wanted = new Map<string, number>()

const keyOf = (group: RealtimeGroup, id?: string) => `${group}:${id ?? ''}`

async function join(key: string) {
  if (!hub || hub.state !== 'Connected') return
  const [group, id] = key.split(':')
  try { await (id ? hub.invoke<boolean>(`Join${group}`, id) : hub.invoke<boolean>(`Join${group}`)) } catch { /* polling covers it */ }
}

async function leave(key: string) {
  if (!hub || hub.state !== 'Connected') return
  const [group, id] = key.split(':')
  try { await (id ? hub.invoke(`Leave${group}`, id) : hub.invoke(`Leave${group}`)) } catch { /* the connection may be closing */ }
}

/** Engine events: refresh whatever the open pages show (only active queries refetch). */
function onEngineEvent(client: QueryClient, prefixes: unknown[][]) {
  for (const queryKey of prefixes) void client.invalidateQueries({ queryKey })
}

/** Joins a hub group while the calling component is mounted (no-op for visitors). */
export function useRealtimeGroup(group: RealtimeGroup, id?: string | null, enabled = true) {
  const { status } = useSession()
  useEffect(() => {
    if (!enabled || status !== 'signed-in' || (group !== 'Referees' && !id)) return
    const key = keyOf(group, id ?? undefined)
    wanted.set(key, (wanted.get(key) ?? 0) + 1)
    if (wanted.get(key) === 1) void join(key)
    return () => {
      const left = (wanted.get(key) ?? 1) - 1
      if (left <= 0) { wanted.delete(key); void leave(key) } else wanted.set(key, left)
    }
  }, [group, id, enabled, status])
}

export default function RealtimeBridge() {
  const { status } = useSession()
  const client = useQueryClient()

  useEffect(() => {
    if (status !== 'signed-in') return
    let stopped = false
    let connection: Hub | null = null
    void import('@microsoft/signalr').then(async signalR => {
      if (stopped) return
      connection = new signalR.HubConnectionBuilder()
        .withUrl(`${apiBaseUrl()}/hubs/kultvibe`, {
          accessTokenFactory: async () => currentAccessToken() ?? (await refreshSession())?.accessToken ?? '',
        })
        .withAutomaticReconnect()
        .configureLogging(signalR.LogLevel.None)
        .build()
      connection.on('NotificationReceived', (n: NotificationItem) => {
        void client.invalidateQueries({ queryKey: ['me', 'notifications'] })
        void client.invalidateQueries({ queryKey: ['me', 'unread'] })
        if (n?.title) toast({ title: n.title, description: n.body ?? undefined, variant: 'info' })
      })
      connection.on('MatchConfirmed', () => {
        for (const key of [['me'], ['leaderboard'], ['city-rivalry'], ['tournament'], ['player']]) void client.invalidateQueries({ queryKey: key })
      })
      connection.on('BracketUpdated', () => onEngineEvent(client, [['bracket'], ['tournament'], ['org'], ['me', 'tournament-matches'], ['me', 'tournaments']]))
      connection.on('TournamentStatusChanged', () => onEngineEvent(client, [['bracket'], ['tournament'], ['tournaments'], ['org'], ['me', 'tournaments']]))
      connection.on('MatchReady', () => onEngineEvent(client, [['match'], ['bracket'], ['me', 'tournament-matches'], ['me', 'tournaments']]))
      connection.on('MatchResultSubmitted', () => onEngineEvent(client, [['match'], ['me', 'tournament-matches']]))
      for (const name of ['DisputeRaised', 'SlaWarning', 'DisputeResolved'])
        connection.on(name, () => onEngineEvent(client, [['referee'], ['match'], ['org'], ['admin', 'disputes']]))
      // Groups are per connection: join again after every reconnect.
      connection.onreconnected(() => { for (const key of wanted.keys()) void join(key) })
      try {
        await connection.start()
        hub = connection
        for (const key of wanted.keys()) void join(key)
      } catch { /* realtime is a bonus; pages still load by polling */ }
    })
    return () => { stopped = true; if (hub === connection) hub = null; void connection?.stop() }
  }, [status, client])

  return null
}
