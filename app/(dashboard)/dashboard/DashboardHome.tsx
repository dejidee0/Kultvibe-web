'use client'

import Link from 'next/link'
import { AccountGate, DashTitle, Panel, useDisplayHandle } from '@/components/dashboard/DashKit'
import { tournamentState } from '@/components/site/Cards'
import { RankEmblem, SceneTile, TileChip } from '@/components/site/Kit'
import { FoundingBadge, formatDate } from '@/components/site/Player'
import { Skeleton } from '@/components/ui/States'
import { CityRivalryBoard, tierProgress } from '@/components/site/CompeteBlocks'
import { CheckInPrompt, NextMatchCard } from '@/components/compete/NextMatch'
import { useMyRanks, useMyTournaments, useTournaments } from '@/lib/api/queries'
import { useMe } from '@/lib/auth/session'
import { naira, sampleWallet } from '@/lib/dashboardSample'
import { showSamples } from '@/lib/figures'
import { scene, tierLabel } from '@/lib/media'

// Reference: DashMobile / DashDesktop. Rank, streak, tournaments and the city board are real;
// the wallet is a labelled preview until payments ship.

function StreakPanel() {
  const { data, isLoading } = useMyRanks()
  const s = data?.streak
  return (
    <Panel title="Streak">
      {isLoading || !s ? <Skeleton className="h-16" label="Loading streak" /> : (
        <div className="flex items-end justify-between gap-3">
          <div>
            <div className="ink-display tabular text-[48px] leading-none">{s.current}<span className="ml-2 text-xl text-muted">{s.current === 1 ? 'day' : 'days'}</span></div>
            <div className="mt-1 text-sm text-chalk-muted">{s.current === 0 ? 'Play a recorded match to start a streak.' : s.playedToday ? 'You played today. Come back tomorrow.' : 'Play today to keep it going.'}</div>
          </div>
          <div className="tabular text-right text-xs text-muted">Best<div className="ink-display text-2xl text-chalk">{s.longest}</div></div>
        </div>
      )}
    </Panel>
  )
}

function RankPanel() {
  const { data, isLoading } = useMyRanks()
  const o = data?.overall
  return (
    <Panel title="Rank" action={<Link href="/dashboard/rank" className="ink-focus flex min-h-touch items-center text-xs font-bold uppercase text-yellow">Details</Link>}>
      {isLoading || !o ? <Skeleton className="h-16" label="Loading rank" /> : (
        <>
          <div className="flex items-center gap-4">
            <RankEmblem tier={o.tier ?? 'Gravel'} size={48} />
            <div><div className="ink-display text-[28px]">{o.label}</div><div className="tabular text-sm text-muted">{o.elo.toLocaleString('en-NG')} ELO{o.nextTier ? ` · ${((o.nextTierMinElo ?? 0) - o.elo).toLocaleString('en-NG')} to ${tierLabel(o.nextTier)}` : ''}</div></div>
          </div>
          {o.nextTier && <div className="mt-3 h-1.5 bg-line"><div className="h-full bg-yellow" style={{ width: `${tierProgress(o.tier, o.elo, o.nextTierMinElo)}%` }} /></div>}
        </>
      )}
    </Panel>
  )
}

function MyTournamentsPanel() {
  const { data, isLoading } = useMyTournaments()
  const upcoming = (data ?? []).filter(r => ['Open', 'RegistrationClosed', 'CheckIn', 'InProgress'].includes(r.tournament.status ?? '')).slice(0, 3)
  return (
    <Panel title="My tournaments" action={<Link href="/dashboard/tournaments" className="ink-focus flex min-h-touch items-center text-xs font-bold uppercase text-yellow">All</Link>}>
      {isLoading ? <Skeleton className="h-24" label="Loading tournaments" /> : upcoming.length === 0 ? (
        <div className="flex flex-col items-start gap-3">
          <p className="text-sm text-chalk-muted">You are not registered for anything coming up.</p>
          <Link href="/compete" className="ink-focus flex min-h-12 items-center rounded-ink bg-yellow px-5 text-sm font-bold uppercase text-ink">Find a tournament</Link>
        </div>
      ) : (
        <ul className="flex flex-col">
          {upcoming.map(({ tournament: t }) => (
            <li key={t.id}><Link href={`/compete/${t.id}`} className="ink-focus flex min-h-12 items-center justify-between gap-3 border-b border-line last:border-b-0">
              <span className="min-w-0"><span className="block truncate font-semibold">{t.title}</span><span className="tabular block text-xs text-muted">{t.game} · {formatDate(t.startsAt, true)}</span></span>
              <span className="flex-none text-[11px] font-bold uppercase tracking-[0.08em] text-muted">{t.status === 'InProgress' ? 'Live' : t.status === 'CheckIn' ? 'Check-in' : 'Registered'}</span>
            </Link></li>
          ))}
        </ul>
      )}
    </Panel>
  )
}

function Recommended() {
  const { data } = useTournaments({ status: 'open', pageSize: 3 })
  const items = data?.items ?? []
  if (!items.length) return null
  return (
    <section className="mt-8" aria-labelledby="rec-h">
      <div className="flex items-baseline justify-between"><h2 id="rec-h" className="ink-display text-[28px]">Open now</h2><Link href="/compete" className="ink-focus flex min-h-touch items-center text-sm font-bold uppercase text-yellow">See all</Link></div>
      <div className="mt-3 grid gap-4 sm:grid-cols-3">
        {items.map((t, i) => (
          <Link key={t.id} href={`/compete/${t.id}`} className="ink-focus flex flex-col border border-line bg-graphite">
            <SceneTile src={scene(i + 3)} cut="none" className="h-32"><TileChip tone="brand" className="absolute left-2.5 top-2.5">{tournamentState(t).label}</TileChip></SceneTile>
            <div className="p-3"><div className="font-bold">{t.title}</div><div className="tabular text-xs text-muted">{t.game} · Free · Starts {formatDate(t.startsAt)}</div></div>
          </Link>
        ))}
      </div>
    </section>
  )
}

function Home() {
  const handle = useDisplayHandle()
  const { data: me } = useMe()
  const w = sampleWallet
  return (
    <div className="mx-auto max-w-[1200px]">
      <div className="text-sm text-muted">{new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'Africa/Lagos' })}</div>
      <DashTitle><span className="lg:hidden">Hey, {handle}</span><span className="hidden lg:inline">Welcome back, {handle}</span></DashTitle>
      {me?.isFoundingMember && (
        <div className="-mt-3 mb-5 flex flex-wrap items-center gap-2 text-sm text-chalk-muted lg:-mt-5"><FoundingBadge number={me.foundingNumber} /> Thanks for being here first.</div>
      )}

      <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr] lg:gap-5">
        <CheckInPrompt />
        <NextMatchCard />
        <RankPanel />
        <StreakPanel />
        <MyTournamentsPanel />
        <Panel title="Wallet" action={<TileChip tone="dark">Preview</TileChip>}>
          {showSamples && <div className="ink-display tabular text-[40px] leading-none text-muted">{naira(w.available)}</div>}
          <p className="mt-2 text-sm text-chalk-muted">{showSamples ? 'Sample balance. ' : ''}Wallets, prizes and withdrawals open in a later phase.</p>
          <Link href="/dashboard/wallet" className="ink-focus mt-3 flex min-h-12 items-center justify-center rounded-ink border border-line text-sm font-bold uppercase">See the wallet preview</Link>
        </Panel>
        <Panel title="City rivalry · this week" className="lg:col-span-2" action={<Link href="/leaderboards" className="ink-focus flex min-h-touch items-center text-xs font-bold uppercase text-yellow">Leaderboards</Link>}>
          <CityRivalryBoard compact />
        </Panel>
      </div>
      <Recommended />
    </div>
  )
}

export default function DashboardHome() {
  return <AccountGate title="Dashboard"><Home /></AccountGate>
}
