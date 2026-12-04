'use client'

import Link from 'next/link'
import { useState } from 'react'
import SlideToConfirm from '@/components/ui/SlideToConfirm'
import Tabs from '@/components/ui/Tabs'
import { toast } from '@/components/ui/Toast'
import { EmptyState, ErrorState, Skeleton } from '@/components/ui/States'
import { AccountGate, DashTitle, Panel, PreviewLine } from '@/components/dashboard/DashKit'
import { tournamentState } from '@/components/site/Cards'
import { tierProgress } from '@/components/site/CompeteBlocks'
import { RankEmblem, SceneTile, TileChip } from '@/components/site/Kit'
import { FoundingBadge, formatDate } from '@/components/site/Player'
import { useMyRanks, useMyTournaments } from '@/lib/api/queries'
import { useMe } from '@/lib/auth/session'
import { sampleNextMatch } from '@/lib/dashboardSample'
import { rankTiers, scene, tierLabel } from '@/lib/media'
import { cn } from '@/lib/cn'

// Remaining dashboard pages (C2, C3, C4, C7, D1, E1 boards). Tournaments and rank are real;
// the match room, go-live and creator hub stay labelled Preview until their phases ship.

/** C2 My tournaments: Upcoming / Past, from /api/users/me/tournaments. */
function MyTournamentsList() {
  const [tab, setTab] = useState('upcoming')
  const { data, isLoading, isError, refetch } = useMyTournaments()
  const rows = data ?? []
  const groups = {
    upcoming: rows.filter(r => r.tournament.status === 'Open' || r.tournament.status === 'InProgress'),
    past: rows.filter(r => r.tournament.status === 'Completed' || r.tournament.status === 'Cancelled'),
  }
  const list = (group: keyof typeof groups) => {
    if (isLoading) return <div className="flex flex-col gap-3">{[0, 1].map(i => <Skeleton key={i} className="h-40" label="Loading tournaments" />)}</div>
    if (isError) return <ErrorState body="We could not load your tournaments." action={{ label: 'Try again', onClick: () => void refetch() }} />
    const items = groups[group]
    if (!items.length) return group === 'upcoming'
      ? <EmptyState title="Nothing coming up" body="Register for a free tournament and it shows here." action={{ label: 'Find a tournament', href: '/compete' }} />
      : <EmptyState title="No past tournaments" body="Finished tournaments you played in appear here." />
    return (
      <ul className="flex flex-col gap-3">
        {items.map(({ tournament: t, registeredAt }, i) => (
          <li key={t.id} className="border border-line bg-graphite">
            <SceneTile src={scene(i)} cut="none" className="h-24"><TileChip tone={t.status === 'InProgress' ? 'brand' : 'dark'} className="absolute left-3 top-3">{tournamentState(t).label}</TileChip></SceneTile>
            <div className="flex flex-col gap-2 p-4">
              <div className="ink-display text-2xl">{t.title}</div>
              <div className="tabular text-sm text-chalk-muted">{t.game} · Starts {formatDate(t.startsAt, true)} · Registered {formatDate(registeredAt)}</div>
              <Link href={`/compete/${t.id}`} className="ink-focus mt-1 flex min-h-12 items-center justify-center rounded-ink bg-yellow text-sm font-bold uppercase tracking-[0.04em] text-ink">View tournament</Link>
            </div>
          </li>
        ))}
      </ul>
    )
  }
  return (
    <div className="mx-auto max-w-[760px]">
      <DashTitle back="/dashboard">My tournaments</DashTitle>
      <Tabs label="Tournament status" value={tab} onChange={setTab} tabs={[
        { value: 'upcoming', label: `Upcoming${groups.upcoming.length ? ` (${groups.upcoming.length})` : ''}`, content: list('upcoming') },
        { value: 'past', label: 'Past', content: list('past') },
      ]} />
    </div>
  )
}

export function MyTournaments() {
  return <AccountGate title="My tournaments"><MyTournamentsList /></AccountGate>
}

/** C3 Match room: report the map result with slide-to-confirm. */
export function MatchRoom() {
  const m = sampleNextMatch
  const [outcome, setOutcome] = useState<'won' | 'lost' | null>(null)
  const [score, setScore] = useState('')
  return (
    <div className="mx-auto max-w-[640px]">
      <DashTitle back="/dashboard/tournaments">Match room</DashTitle>
      <Panel>
        <div className="tabular grid grid-cols-[1fr_auto_1fr] items-center gap-3 text-center">
          <div><div className="font-bold">{m.you.name}</div><div className="text-xs text-muted">{m.you.elo.toLocaleString('en-NG')}</div></div>
          <div className="ink-display text-[44px]">1–0</div>
          <div><div className="font-bold">{m.them.name}</div><div className="text-xs text-muted">{m.them.elo.toLocaleString('en-NG')}</div></div>
        </div>
        <p className="mt-2 text-center text-sm text-chalk-muted">{m.tournament} · {m.round} · Map 2 of 3</p>
      </Panel>
      <section className="mt-5 flex flex-col gap-3" aria-labelledby="report-h">
        <h2 id="report-h" className="text-xs font-bold uppercase tracking-[0.14em] text-muted">Report map 2 result</h2>
        <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Result">
          {(['won', 'lost'] as const).map(o => (
            <button key={o} type="button" role="radio" aria-checked={outcome === o} onClick={() => setOutcome(o)}
              className={cn('ink-focus min-h-12 rounded-ink text-sm font-bold uppercase', outcome === o ? 'bg-chalk text-ink' : 'border border-line')}>I {o}</button>
          ))}
        </div>
        <label className="flex flex-col gap-1.5 text-[13px] font-semibold">Score
          <input value={score} onChange={e => setScore(e.target.value)} placeholder="16 – 11" inputMode="numeric" className="min-h-12 rounded-ink border-2 border-line bg-ink px-3.5 text-base text-chalk focus:border-yellow focus:outline-none" />
        </label>
        <button type="button" onClick={() => toast({ title: 'Evidence uploads open at launch', variant: 'info' })} className="ink-focus min-h-14 border border-dashed border-line-strong text-sm text-chalk-muted">Add screenshot of the final scoreboard</button>
        <SlideToConfirm label="Slide to submit result" disabled={!outcome} onConfirm={() => toast({ title: 'Results open at launch', description: 'This is a sample match. Nothing was submitted.', variant: 'info' })} />
        <button type="button" onClick={() => toast({ title: 'Disputes open at launch', variant: 'info' })} className="ink-focus min-h-touch w-fit text-sm font-bold text-yellow">Open a dispute</button>
        <p className="text-xs leading-normal text-muted">Both captains report. If results match, the next map unlocks. If not, a referee reviews the evidence.</p>
      </section>
      <PreviewLine>Preview: players report their own results in a later phase. For now a referee records every result.</PreviewLine>
    </div>
  )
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
        <Panel title="Earned this month"><div className="ink-display tabular text-[36px]">₦142,800</div></Panel>
        <Panel title="Open deals"><div className="ink-display tabular text-[36px]">7</div></Panel>
      </div>
      <PreviewLine>Preview: sample creator numbers. Creator tools open in a later phase.</PreviewLine>
    </div>
  )
}
