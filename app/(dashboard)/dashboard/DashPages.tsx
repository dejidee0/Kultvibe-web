'use client'

import Link from 'next/link'
import { useState } from 'react'
import Tabs from '@/components/ui/Tabs'
import { EmptyState, ErrorState, Skeleton } from '@/components/ui/States'
import { CheckInButton } from '@/components/compete/NextMatch'
import { AccountGate, DashTitle, Panel, PreviewLine } from '@/components/dashboard/DashKit'
import { tournamentState } from '@/components/site/Cards'
import { tierProgress } from '@/components/site/CompeteBlocks'
import { RankEmblem, SceneTile, TileChip } from '@/components/site/Kit'
import { FoundingBadge, formatDate } from '@/components/site/Player'
import type { MyTournament } from '@/lib/api/client'
import { useMyRanks, useMyTournaments } from '@/lib/api/queries'
import { useMe } from '@/lib/auth/session'
import { rankTiers, scene, tierLabel } from '@/lib/media'
import { cn } from '@/lib/cn'
import { formatNairaCompact, showSamples } from '@/lib/figures'
import { sampleCreatorEarnings } from '@/lib/dashboardSample'

// Remaining dashboard pages (C2, C4, C7, D1, E1 boards). Tournaments and rank are real; the match
// room (C3) is real and lives in matches/[id]. Go-live and the creator hub stay labelled Preview.

/** C2 My tournaments: Active (check-in or live) / Upcoming / Past, from /api/users/me/tournaments. */
function MyTournamentsList() {
  const [tab, setTab] = useState<string | null>(null)
  const { data, isLoading, isError, refetch } = useMyTournaments()
  const rows = data ?? []
  const groups = {
    active: rows.filter(r => r.tournament.status === 'CheckIn' || r.tournament.status === 'InProgress'),
    upcoming: rows.filter(r => r.tournament.status === 'Open' || r.tournament.status === 'RegistrationClosed'),
    past: rows.filter(r => r.tournament.status === 'Completed' || r.tournament.status === 'Cancelled'),
  }
  const card = (r: MyTournament, i: number) => {
    const t = r.tournament
    const next = r.nextMatch
    return (
      <li key={t.id} className={cn('border bg-graphite', next?.actionNeeded || r.canCheckIn ? 'border-yellow' : 'border-line')}>
        <SceneTile src={scene(i)} cut="none" className="h-24"><TileChip tone={t.status === 'InProgress' || t.status === 'CheckIn' ? 'brand' : 'dark'} className="absolute left-3 top-3">{next ? next.roundLabel : tournamentState(t).label}</TileChip></SceneTile>
        <div className="flex flex-col gap-2 p-4">
          <div className="ink-display text-2xl">{t.title}</div>
          {next ? (
            <div className="tabular text-sm text-chalk-muted">vs <b className="text-chalk">{next.opponent?.name ?? 'TBD'}</b> · {next.actionNeeded ? 'Your move' : next.status === 'Pending' ? 'Waiting for the previous round' : 'In play'}</div>
          ) : r.canCheckIn ? (
            <div className="text-sm text-chalk-muted">Check in before {formatDate(t.startsAt, true)} or you are removed before the draw.</div>
          ) : (
            <div className="tabular text-sm text-chalk-muted">{t.game} · Starts {formatDate(t.startsAt, true)} · Registered {formatDate(r.registeredAt)}{r.checkedIn ? ' · Checked in' : ''}</div>
          )}
          {r.entryStatus === 'Eliminated' && <div className="text-sm text-muted">Knocked out. Watch the rest of the bracket.</div>}
          {r.entryStatus === 'Champion' && <div className="text-sm font-bold text-yellow">Champion</div>}
          {next ? (
            <Link href={`/dashboard/matches/${next.matchId}`} className="ink-focus mt-1 flex min-h-12 items-center justify-center rounded-ink bg-yellow text-sm font-bold uppercase tracking-[0.04em] text-ink">Open match room</Link>
          ) : r.canCheckIn ? (
            <CheckInButton row={r} className="mt-1" />
          ) : (
            <Link href={`/compete/${t.id}`} className="ink-focus mt-1 flex min-h-12 items-center justify-center rounded-ink border border-line text-sm font-bold uppercase tracking-[0.04em]">{t.status === 'InProgress' || t.status === 'Completed' ? 'View bracket' : 'View tournament'}</Link>
          )}
        </div>
      </li>
    )
  }
  const list = (group: keyof typeof groups) => {
    if (isLoading) return <div className="flex flex-col gap-3">{[0, 1].map(i => <Skeleton key={i} className="h-40" label="Loading tournaments" />)}</div>
    if (isError) return <ErrorState body="We could not load your tournaments." action={{ label: 'Try again', onClick: () => void refetch() }} />
    const items = groups[group]
    if (!items.length) return group === 'past'
      ? <EmptyState title="No past tournaments" body="Finished tournaments you played in appear here." />
      : group === 'active'
        ? <EmptyState title="Nothing live right now" body="Tournaments show here once check-in opens." />
        : <EmptyState title="Nothing coming up" body="Register for a free tournament and it shows here." action={{ label: 'Find a tournament', href: '/compete' }} />
    return <ul className="flex flex-col gap-3">{items.map(card)}</ul>
  }
  const current = tab ?? (groups.active.length ? 'active' : 'upcoming')
  return (
    <div className="mx-auto max-w-[760px]">
      <DashTitle back="/dashboard">My tournaments</DashTitle>
      <Tabs label="Tournament status" value={current} onChange={setTab} tabs={[
        { value: 'active', label: `Active${groups.active.length ? ` (${groups.active.length})` : ''}`, content: list('active') },
        { value: 'upcoming', label: `Upcoming${groups.upcoming.length ? ` (${groups.upcoming.length})` : ''}`, content: list('upcoming') },
        { value: 'past', label: 'Past', content: list('past') },
      ]} />
    </div>
  )
}

export function MyTournaments() {
  return <AccountGate title="My tournaments"><MyTournamentsList /></AccountGate>
}

/** C4 Rank: overall tier, progress, by game, ELO history, ladder. */
function Rank() {
  const { data, isLoading, isError, refetch } = useMyRanks()
  const { data: me } = useMe()
  if (isLoading) return <div className="mx-auto flex max-w-[760px] flex-col gap-4"><Skeleton className="h-40" label="Loading rank" /><Skeleton className="h-60" /></div>
  if (isError || !data) return <div className="mx-auto max-w-[760px]"><ErrorState body="We could not load your rank." action={{ label: 'Try again', onClick: () => void refetch() }} /></div>
  const o = data.overall
  const tiers = data.tiers.length ? data.tiers : rankTiers.map(t => ({ tier: t.key, label: t.label, minElo: t.min }))
  const current = tiers.findIndex(t => t.tier === o.tier)
  const floor = tiers[current]?.minElo ?? 0
  return (
    <div className="mx-auto max-w-[760px]">
      <DashTitle back="/dashboard">Rank</DashTitle>
      <Panel>
        <div className="flex items-center gap-4">
          <RankEmblem tier={o.tier ?? 'Gravel'} size={64} />
          <div className="min-w-0">
            <div className="ink-display text-[40px]">{o.label}</div>
            <div className="tabular text-sm text-muted">{o.elo.toLocaleString('en-NG')} ELO · highest tier across your games</div>
            {me?.isFoundingMember && <FoundingBadge number={me.foundingNumber} className="mt-2" />}
          </div>
        </div>
        {o.nextTier ? (
          <>
            <div className="tabular mt-4 flex justify-between text-xs text-muted"><span>{floor.toLocaleString('en-NG')}</span><span>{((o.nextTierMinElo ?? 0) - o.elo).toLocaleString('en-NG')} to {tierLabel(o.nextTier)}</span><span>{(o.nextTierMinElo ?? 0).toLocaleString('en-NG')}</span></div>
            <div className="mt-1 h-2 bg-line"><div className="h-full bg-yellow" style={{ width: `${tierProgress(o.tier, o.elo, o.nextTierMinElo)}%` }} /></div>
          </>
        ) : <p className="mt-4 text-sm font-semibold text-yellow">Top tier. Defend it.</p>}
      </Panel>
      <Panel title="Streak" className="mt-4">
        <div className="tabular flex gap-8"><div><div className="ink-display text-[36px] leading-none">{data.streak.current}</div><div className="text-xs text-muted">Current (days)</div></div><div><div className="ink-display text-[36px] leading-none">{data.streak.longest}</div><div className="text-xs text-muted">Best</div></div></div>
      </Panel>
      <Panel title="By game" className="mt-4">
        {data.ratings.length === 0 ? <p className="text-sm text-chalk-muted">Every game starts at 1,000 ELO. Your first recorded match sets your rating.</p> : (
          <ul className="tabular flex flex-col">
            {data.ratings.map(r => (
              <li key={r.game} className="flex min-h-14 items-center justify-between gap-3 border-b border-line last:border-b-0">
                <div className="min-w-0"><div className="font-bold">{r.game}</div><div className="text-xs text-muted">{r.tierLabel} · {r.wins + r.losses} matches · {r.wins + r.losses ? Math.round((r.wins / (r.wins + r.losses)) * 100) : 0}% wins</div></div>
                <div className="font-bold">{r.elo.toLocaleString('en-NG')}</div>
              </li>
            ))}
          </ul>
        )}
      </Panel>
      {data.history.length > 0 && (
        <Panel title="Recent ELO changes" className="mt-4">
          <ul className="tabular flex flex-col">
            {data.history.slice(0, 10).map(h => (
              <li key={`${h.matchId}-${h.createdAt}`} className="flex min-h-12 items-center justify-between gap-3 border-b border-line last:border-b-0 text-sm">
                <span className="min-w-0 truncate">{h.game} · {formatDate(h.createdAt)}</span>
                <span className="flex-none"><span className="text-muted">{h.before} → {h.after}</span> <b className={h.delta > 0 ? 'text-yellow' : 'text-chalk-muted'}>{h.delta > 0 ? '+' : h.delta < 0 ? '−' : ''}{Math.abs(h.delta)}</b></span>
              </li>
            ))}
          </ul>
        </Panel>
      )}
      <Panel title="Ladder" className="mt-4">
        <ol className="flex flex-col-reverse gap-1">
          {tiers.map((t, i) => (
            <li key={t.tier} className={cn('flex min-h-12 items-center gap-3 px-2', i === current && 'border border-yellow bg-yellow-tint')}>
              <RankEmblem tier={t.tier ?? 'Gravel'} size={24} /><span className="flex-1 font-semibold">{t.label}</span>
              <span className="tabular text-xs text-muted">{t.minElo.toLocaleString('en-NG')}{i === tiers.length - 1 ? '+' : ''}</span>
              {i === current && <span className="text-[11px] font-bold text-yellow">YOU</span>}
            </li>
          ))}
        </ol>
      </Panel>
    </div>
  )
}

export function RankView() {
  return <AccountGate title="Rank"><Rank /></AccountGate>
}

export { default as SettingsView } from './settings/SettingsView'

/** D1 Go live: OBS status, stream info, key (sample). */
export function GoLiveView() {
  return (
    <div className="mx-auto max-w-[1000px]">
      <DashTitle back="/dashboard" aside={<button type="button" disabled className="min-h-12 cursor-not-allowed rounded-ink bg-line px-5 text-sm font-bold uppercase text-faint">Start stream</button>}>Go live</DashTitle>
      <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
        <div className="flex flex-col gap-4">
          <SceneTile src={scene(8)} cut="none" className="aspect-video" sizes="(min-width: 1024px) 55vw, 100vw"><TileChip tone="dark" className="absolute left-3 top-3">Not live yet</TileChip></SceneTile>
          <Panel title="Stream info">
            <div className="flex flex-col gap-3">
              {[['Title', 'CS2 Qualifier round 3, gift battle on'], ['Game', 'CS2'], ['Linked tournament', 'CS2 Africa Qualifiers']].map(([l, v]) => (
                <label key={l} className="flex flex-col gap-1.5 text-[13px] font-semibold">{l}<input defaultValue={v} className="min-h-12 rounded-ink border-2 border-line bg-ink px-3.5 text-base text-chalk focus:border-yellow focus:outline-none" /></label>
              ))}
            </div>
          </Panel>
        </div>
        <Panel title="Connect OBS">
          <dl className="flex flex-col gap-3 text-sm">
            <div><dt className="text-xs text-muted">Server URL</dt><dd className="mt-1 rounded-ink border border-line bg-ink px-3 py-2.5 font-mono text-xs">Issued when live streaming opens</dd></div>
            <div><dt className="text-xs text-muted">Stream key</dt><dd className="mt-1 rounded-ink border border-line bg-ink px-3 py-2.5 font-mono text-xs">••••••••••••••••</dd></div>
          </dl>
          <p className="mt-3 text-xs text-muted">Never share your key. Anyone with it can stream to your channel.</p>
        </Panel>
      </div>
      <PreviewLine>Preview: live streaming opens in a later phase. No key has been issued.</PreviewLine>
    </div>
  )
}

/** E1 Creator hub: brand deal eligibility. */
export function CreatorHubView() {
  const bars = [['Followers', 24100, 500], ['Streams', 34, 10], ['Days on KultVibe', 41, 30]] as const
  return (
    <div className="mx-auto max-w-[760px]">
      <DashTitle back="/dashboard">Creator hub</DashTitle>
      <Panel title="Brand deal eligibility">
        <ul className="flex flex-col gap-4">
          {bars.map(([label, have, need]) => (
            <li key={label}>
              <div className="tabular flex justify-between text-sm"><span className="font-semibold">{label}</span><span className="text-muted">{have.toLocaleString('en-NG')} / {need.toLocaleString('en-NG')}</span></div>
              <div className="mt-1.5 h-1.5 bg-line"><div className="h-full bg-money" style={{ width: `${Math.min(100, (have / need) * 100)}%` }} /></div>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-sm font-semibold text-money">Sample account qualifies for brand deals.</p>
      </Panel>
      <div className="mt-4 grid grid-cols-2 gap-4">
        <Panel title="Earned this month"><div className="ink-display tabular text-[36px]">{showSamples ? formatNairaCompact(sampleCreatorEarnings) : '—'}</div></Panel>
        <Panel title="Open deals"><div className="ink-display tabular text-[36px]">7</div></Panel>
      </div>
      <PreviewLine>Preview: sample creator numbers. Creator tools open in a later phase.</PreviewLine>
    </div>
  )
}
