'use client'

import { useState } from 'react'
import { FilterChips } from '@/components/ui/Chip'
import { EmptyState } from '@/components/ui/States'
import SwipeRow from '@/components/ui/SwipeRow'
import { DashTitle, PreviewLine } from '@/components/dashboard/DashKit'
import { sampleNotifications } from '@/lib/dashboardSample'
import { cn } from '@/lib/cn'

// Reference: C6Notifs and L4NotifSwipe (swipe left for Read / Clear; the ••• button does the same).

const filters = [{ value: 'all', label: 'All' }, { value: 'matches', label: 'Matches' }, { value: 'money', label: 'Money' }, { value: 'social', label: 'Social' }]

export default function NotificationsView() {
  const [filter, setFilter] = useState('all')
  const [items, setItems] = useState(sampleNotifications.map((n, i) => ({ ...n, read: i < 2 })))
  const visible = items.filter(n => filter === 'all' || n.kind === filter)

  return (
    <div className="mx-auto max-w-[760px]">
      <DashTitle back="/dashboard" aside={
        <button type="button" onClick={() => setItems(v => v.map(n => ({ ...n, read: true })))} className="ink-focus min-h-touch text-sm font-bold text-yellow">Mark all read</button>
      }>Notifications</DashTitle>
      <FilterChips label="Filter notifications" options={filters} value={filter} onChange={setFilter} />
      <p className="mb-2 mt-4 text-xs text-muted lg:hidden">Swipe a notification left for actions.</p>
      {visible.length === 0 ? <div className="mt-4"><EmptyState title="All clear" body="Nothing new here." /></div> : (
        <div className="mt-2 border-t border-line">
          {visible.map(n => (
            <SwipeRow key={n.id} actions={[
              { label: n.read ? 'Unread' : 'Read', onAction: () => setItems(v => v.map(x => x.id === n.id ? { ...x, read: !x.read } : x)) },
              { label: 'Clear', tone: 'danger', onAction: () => setItems(v => v.filter(x => x.id !== n.id)) },
            ]}>
              <div className="flex items-start gap-3">
                <span aria-hidden className={cn('mt-1.5 h-2 w-2 flex-none rounded-full', n.read ? 'bg-transparent' : 'bg-yellow')} />
                <div className="min-w-0 flex-1">
                  <div className={cn('text-sm', n.read ? 'font-semibold text-chalk-muted' : 'font-bold')}>{n.title}{!n.read && <span className="sr-only"> (unread)</span>}</div>
                  <div className="truncate text-xs text-muted">{n.body}</div>
                </div>
                <span className="tabular flex-none text-xs text-faint">{n.when}</span>
              </div>
            </SwipeRow>
          ))}
        </div>
      )}
      <PreviewLine>Preview: sample notifications. Real alerts arrive once accounts open.</PreviewLine>
    </div>
  )
}
