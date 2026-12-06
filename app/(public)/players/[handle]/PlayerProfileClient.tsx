'use client'

import Link from 'next/link'
import { useState } from 'react'
import Tabs from '@/components/ui/Tabs'
import { EmptyState, ErrorState, Skeleton } from '@/components/ui/States'
import { Gutter, RankEmblem } from '@/components/site/Kit'
import { FoundingBadge, PlayerAvatar, placeLabel } from '@/components/site/Player'
import { AchievementGrid, MatchList, tierProgress } from '@/components/site/CompeteBlocks'
import { ApiError } from '@/lib/api/client'
import { usePlayer } from '@/lib/api/queries'
import NotFoundBoard from '@/components/site/NotFoundBoard'
import { tierLabel } from '@/lib/media'

// Reference: ProfileMobile / ProfileDesktop. Real public profile from /api/players/{handle}.

export default function PlayerProfileClient({ handle }: { handle: string }) {
  const [tab, setTab] = useState('overview')
  const { data: p, isLoading, isError, error, refetch } = usePlayer(handle)

  if (isLoading) {
    return <Gutter className="flex flex-col gap-4 py-16"><Skeleton className="h-24 w-24 rounded-full" label="Loading profile" /><Skeleton className="h-12 w-2/3" /><Skeleton className="h-40" /></Gutter>
  }
  if (isError || !p) {
    const missing = error instanceof ApiError && error.status === 404
    if (missing) {
      return <NotFoundBoard as="section" title="Player not found." body={`Nobody on KultVibe uses the handle “${handle}”. They may have changed it.`} secondary={{ label: 'See the leaderboards', href: '/leaderboards' }} />
    }
    return (
      <Gutter className="py-16">
        {missing
          ? <EmptyState title="Player not found" body={`Nobody on KultVibe uses the handle “${handle}”.`} action={{ label: 'See the leaderboards', href: '/leaderboards' }} />
          : <ErrorState body="We could not load this profile." action={{ label: 'Try again', onClick: () => void refetch() }} />}
      </Gutter>
    )
  }

  const overall = p.overall
  const wins = p.ratings.reduce((s, r) => s + r.wins, 0)
  const losses = p.ratings.reduce((s, r) => s + r.losses, 0)
  const played = wins + losses
  const stats: [string, string][] = [
    ['Win rate', played ? `${Math.round((wins / played) * 100)}%` : '—'],
    ['Record', played ? `${wins}–${losses}` : '—'],
    ['Streak', `${p.streak.current} ${p.streak.current === 1 ? 'day' : 'days'}`],
    ['Best streak', `${p.streak.longest}`],
  ]
  const progress = tierProgress(overall.tier, overall.elo, overall.nextTierMinElo)

  const overview = (
    <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
      <section aria-labelledby="recent-h">
        <h2 id="recent-h" className="ink-display text-[28px]">Recent matches</h2>
        <div className="mt-3"><MatchList matches={p.recentMatches.slice(0, 5)} me={p.handle} /></div>
      </section>
      <div className="flex flex-col gap-6">
        <section aria-labelledby="rank-h" className="border border-line bg-graphite p-5">
          <h2 id="rank-h" className="text-xs font-bold uppercase tracking-[0.14em] text-muted">Rank</h2>
          <div className="mt-3 flex items-center gap-4">
            <RankEmblem tier={overall.tier ?? 'Gravel'} size={56} />
            <div><div className="ink-display text-[32px]">{overall.label ?? tierLabel(overall.tier ?? 'Gravel')}</div><div className="tabular text-sm text-muted">{overall.elo.toLocaleString('en-NG')} ELO</div></div>
          </div>
          {overall.nextTier && <><div className="mt-4 h-1.5 bg-line"><div className="h-full bg-yellow" style={{ width: `${progress}%` }} /></div><div className="tabular mt-1 text-xs text-muted">{((overall.nextTierMinElo ?? 0) - overall.elo).toLocaleString('en-NG')} to {tierLabel(overall.nextTier)}</div></>}
        </section>
        {p.placements.length > 0 && (
          <section aria-labelledby="places-h" data-placements className="border border-yellow bg-graphite p-5">
            <h2 id="places-h" className="text-xs font-bold uppercase tracking-[0.14em] text-muted">Tournament finishes</h2>
            <ul className="mt-2">{p.placements.map(pl => (
              <li key={`${pl.tournamentId}-${pl.place}`} className="flex min-h-12 items-center gap-3 border-b border-line last:border-b-0">
                <span className="ink-display tabular w-10 text-2xl text-yellow">{placeLabel(pl.place)}</span>
                <Link href={`/compete/${pl.tournamentId}`} className="ink-focus min-w-0 flex-1 truncate font-bold hover:underline">{pl.tournamentTitle}</Link>
                <span className="text-xs text-muted">{pl.game}</span>
              </li>
            ))}</ul>
          </section>
        )}
        {p.ratings.length > 0 && (
          <section aria-labelledby="games-h" className="border border-line bg-graphite p-5">
            <h2 id="games-h" className="text-xs font-bold uppercase tracking-[0.14em] text-muted">By game</h2>
            <ul className="tabular mt-2">{p.ratings.map(r => <li key={r.game} className="flex min-h-12 items-center justify-between border-b border-line last:border-b-0"><span><span className="font-bold">{r.game}</span><span className="block text-xs text-muted">{r.tierLabel} · {r.wins}–{r.losses}</span></span><b>{r.elo.toLocaleString('en-NG')}</b></li>)}</ul>
          </section>
        )}
        {p.teams.length > 0 && (
          <section aria-labelledby="team-h" className="border border-line bg-graphite p-5">
            <h2 id="team-h" className="text-xs font-bold uppercase tracking-[0.14em] text-muted">Teams</h2>
            <ul className="mt-2">{p.teams.map(t => <li key={t.id} className="flex min-h-11 items-center justify-between"><span className="font-bold">{t.name}{t.tag ? ` [${t.tag}]` : ''}</span><span className="text-xs text-muted">{t.game ?? ''}</span></li>)}</ul>
          </section>
        )}
      </div>
    </div>
  )

  return (
    <Gutter className="flex flex-col gap-5 pb-16 pt-10 lg:pb-[88px] lg:pt-16">
      <div className="flex min-w-0 items-end gap-4">
        <PlayerAvatar player={p} size={112} className="border-4 border-ink" />
        <div className="min-w-0 pb-1">
          {p.isFoundingMember && <FoundingBadge number={p.foundingNumber} />}
          <h1 className="ink-display mt-2 break-words text-[32px] xs:text-[44px] lg:text-[80px]">{p.handle}</h1>
          <p className="text-sm text-chalk-muted">{[p.city, p.mainGame && `Plays ${p.mainGame}`, `Joined ${new Date(p.joinedAt).toLocaleDateString('en-GB', { month: 'short', year: 'numeric' })}`].filter(Boolean).join(' · ')}</p>
        </div>
      </div>

      <dl className="tabular grid grid-cols-2 gap-px border border-line bg-line lg:grid-cols-5">
        <div className="col-span-2 flex items-center gap-3 bg-graphite p-4 lg:col-span-1">
          <RankEmblem tier={overall.tier ?? 'Gravel'} size={36} />
          <div><dt className="text-xs text-muted">{overall.label}</dt><dd className="font-bold">{overall.elo.toLocaleString('en-NG')} ELO</dd></div>
        </div>
        {stats.map(([k, v]) => <div key={k} className="bg-graphite p-4"><dt className="text-xs text-muted">{k}</dt><dd className="ink-display mt-1 text-[28px] leading-none">{v}</dd></div>)}
      </dl>

      <Tabs label="Profile sections" value={tab} onChange={setTab} tabs={[
        { value: 'overview', label: 'Overview', content: overview },
        { value: 'matches', label: 'Matches', content: <MatchList matches={p.recentMatches} me={p.handle} /> },
        { value: 'achievements', label: 'Achievements', content: <AchievementGrid items={p.achievements} /> },
        { value: 'about', label: 'About', content: p.bio ? <p className="max-w-2xl whitespace-pre-line text-[15px] leading-relaxed text-chalk-muted">{p.bio}</p> : <p className="text-chalk-muted">{p.handle} has not written a bio yet.</p> },
      ]} />
      <Link href="/leaderboards" className="ink-focus flex min-h-touch w-fit items-center text-sm font-bold uppercase text-yellow">See the leaderboards</Link>
    </Gutter>
  )
}
