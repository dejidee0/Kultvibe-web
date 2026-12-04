'use client'

import Link from 'next/link'
import { EmptyState, ErrorState, Skeleton } from '@/components/ui/States'
import SwipeRow from '@/components/ui/SwipeRow'
import { toast } from '@/components/ui/Toast'
import { AccountGate, DashTitle } from '@/components/dashboard/DashKit'
import { timeAgo } from '@/components/site/Player'
import { useClearNotification, useMarkAllRead, useMarkRead, useNotifications } from '@/lib/api/queries'
import { cn } from '@/lib/cn'

// Reference: C6Notifs and L4NotifSwipe (swipe left for Read / Clear; the ••• button does the same).
// Real notifications from /api/notifications; new ones arrive over SignalR.

function List() {
  const { data, isLoading, isError, refetch } = useNotifications()
  const markRead = useMarkRead()
  const markAll = useMarkAllRead()
  const clear = useClearNotification()
  const items = data?.items ?? []
  const fail = () => toast({ title: 'That did not save. Try again.', variant: 'error' })

  return (
    <div className="mx-auto max-w-[760px]">
      <DashTitle back="/dashboard" aside={items.some(n => !n.read) &&
        <button type="button" onClick={() => markAll.mutate(undefined, { onError: fail })} className="ink-focus min-h-touch flex-none text-sm font-bold text-yellow">Mark all read</button>
      }>Notifications</DashTitle>
      {isLoading ? <div className="flex flex-col gap-2">{[0, 1, 2].map(i => <Skeleton key={i} className="h-16" label="Loading notifications" />)}</div>
        : isError ? <ErrorState body="We could not load your notifications." action={{ label: 'Try again', onClick: () => void refetch() }} />
        : items.length === 0 ? <EmptyState title="All clear" body="Match results, tournament reminders and team invites show up here." />
        : (
          <>
            <p className="mb-2 text-xs text-muted lg:hidden">Swipe a notification left for actions.</p>
            <div className="border-t border-line">
              {items.map(n => (
                <SwipeRow key={n.id} actions={[
                  ...(n.read ? [] : [{ label: 'Read', onAction: () => markRead.mutate(n.id, { onError: fail }) }]),
                  { label: 'Clear', tone: 'danger' as const, onAction: () => clear.mutate(n.id, { onError: fail }) },
                ]}>
                  <div className="flex items-start gap-3">
                    <span aria-hidden className={cn('mt-1.5 h-2 w-2 flex-none rounded-full', n.read ? 'bg-transparent' : 'bg-yellow')} />
                    <div className="min-w-0 flex-1">
                      {n.link
                        ? <Link href={n.link} onClick={() => { if (!n.read) markRead.mutate(n.id) }} className={cn('ink-focus text-sm hover:text-yellow', n.read ? 'font-semibold text-chalk-muted' : 'font-bold')}>{n.title}</Link>
                        : <div className={cn('text-sm', n.read ? 'font-semibold text-chalk-muted' : 'font-bold')}>{n.title}</div>}
                      {!n.read && <span className="sr-only"> (unread)</span>}
                      {n.body && <div className="text-xs text-muted">{n.body}</div>}
                    </div>
                    <span className="tabular flex-none text-xs text-faint">{timeAgo(n.createdAt)}</span>
                  </div>
                </SwipeRow>
              ))}
            </div>
          </>
        )}
    </div>
  )
}

export default function NotificationsView() {
  return <AccountGate title="Notifications"><List /></AccountGate>
}
