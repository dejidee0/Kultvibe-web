'use client'

import { useQueryClient } from '@tanstack/react-query'
import { useEffect } from 'react'
import { toast } from '@/components/ui/Toast'
import { useSession } from '@/lib/auth/session'
import { apiBaseUrl, currentAccessToken, refreshSession, type NotificationItem } from './client'

// SignalR bridge (/hubs/kultvibe). The API puts each connection in its user:{id} group and
// pushes NotificationReceived and MatchConfirmed; we refresh the matching queries.
// Loaded only when signed in, and the library is imported lazily so it never ships to visitors.

export default function RealtimeBridge() {
  const { status } = useSession()
  const client = useQueryClient()

  useEffect(() => {
    if (status !== 'signed-in') return
    let stopped = false
    let connection: import('@microsoft/signalr').HubConnection | null = null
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
      try { await connection.start() } catch { /* realtime is a bonus; pages still load by polling */ }
    })
    return () => { stopped = true; void connection?.stop() }
  }, [status, client])

  return null
}
