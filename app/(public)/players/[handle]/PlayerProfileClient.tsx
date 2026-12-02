'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useState } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import Tabs from '@/components/ui/Tabs'
import { toast } from '@/components/ui/Toast'
import { handleOf } from '@/components/site/Cards'
import { Gutter, RankEmblem, SceneTile, TileChip } from '@/components/site/Kit'
import { avatar, indexFor, rankTiers, scene, tierLabel } from '@/lib/media'
import type { PlayerData } from '@/lib/playersData'
import { streamsData } from '@/lib/streamsData'
import { cn } from '@/lib/cn'

// Reference: ProfileMobile / ProfileDesktop. A sample player (labelled Preview).

export default function PlayerProfileClient({ player: p }: { player: PlayerData }) {
  const [tab, setTab] = useState('overview')
  const name = handleOf(p.displayName ?? p.handle)
  const elo = (rankTiers.find(t => t.key === p.tier)?.min ?? 1000) + Math.round((p.tierProgress ?? 0) * 1.4)
  const stream = streamsData.find(s => handleOf(s.streamer).toLowerCase() === name.toLowerCase())
  const matches = p.matchHistory ?? []
  const achievements = p.achievements ?? []

  const stats = [
    ['Win rate', p.winRate ?? '—'],
    ['Tournaments', String(p.tournamentsPlayed ?? '—')],
    ['Record', p.wins !== undefined ? `${p.wins}–${p.losses}` : '—'],
    ['Prize money', p.totalEarnings ?? '—'],
  ]

  const matchList = matches.length ? (
    <ol className="flex flex-col gap-2">
      {matches.map(m => (
        <li key={m.id} className="flex min-h-14 items-center gap-3 bg-graphite px-4 py-3">
          <TileChip tone={m.result === 'win' ? 'money' : 'dark'}>{m.result === 'win' ? 'Win' : 'Loss'}</TileChip>
          <div className="min-w-0 flex-1">
            <div className="truncate font-bold">vs {handleOf(m.opponent)}</div>
            <div className="truncate text-xs text-muted">{m.tournament} · {m.round}</div>
          </div>
          <div className="tabular text-right text-xs text-muted"><div className={cn('font-bold', m.prize !== '—' && 'text-money')}>{m.prize}</div><div>{m.date}</div></div>
        </li>
      ))}
    </ol>
  ) : <p className="text-chalk-muted">No matches yet.</p>

  const overview = (
    <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
      <section aria-labelledby="recent-h">
        <h2 id="recent-h" className="ink-display text-[28px]">Recent matches</h2>
        <div className="mt-3">{matchList}</div>
      </section>
      <div className="flex flex-col gap-6">
        <section aria-labelledby="rank-h" className="border border-line bg-graphite p-5">
          <h2 id="rank-h" className="text-xs font-bold uppercase tracking-[0.14em] text-muted">Rank</h2>
          <div className="mt-3 flex items-center gap-4">
            <RankEmblem tier={p.tier} size={56} />
            <div><div className="ink-display text-[32px]">{tierLabel(p.tier)}</div><div className="tabular text-sm text-muted">{elo.toLocaleString('en-NG')} ELO · sample</div></div>
          </div>
          <div className="mt-4 h-1.5 bg-line"><div className="h-full bg-yellow" style={{ width: `${p.tierProgress ?? 0}%` }} /></div>
        </section>
        {p.team && (
          <section aria-labelledby="team-h" className="border border-line bg-graphite p-5">
            <h2 id="team-h" className="text-xs font-bold uppercase tracking-[0.14em] text-muted">Team</h2>
            <div className="mt-2 font-bold">{p.team}</div>
          </section>
        )}
      </div>
    </div>
  )

  const trophyList = achievements.length ? (
    <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {achievements.map(a => (
        <li key={a.id} className={cn('flex flex-col gap-2 border bg-graphite p-4', a.earned ? 'border-yellow' : 'border-line opacity-60')}>
          <HugeiconsIcon icon={a.icon} size={24} color={a.earned ? '#FFD800' : '#6E6E6A'} strokeWidth={1.5} />
          <div className="font-bold">{a.name}</div>
          <div className="text-xs text-muted">{a.description}</div>
          <div className="mt-auto text-[11px] font-bold uppercase tracking-[0.08em] text-faint">{a.earned ? `Earned ${a.earnedDate}` : 'Locked'}</div>
        </li>
      ))}
    </ul>
  ) : <p className="text-chalk-muted">No achievements yet.</p>

  return (
    <>
      <section className="relative">
        <SceneTile src={scene(indexFor(p.handle))} cut="none" className="h-[180px] lg:h-[300px]" sizes="100vw" priority />
        <div aria-hidden className="absolute inset-0 bg-gradient-to-b from-transparent to-ink" />
      </section>
      <Gutter className="relative -mt-16 flex flex-col gap-5 lg:-mt-24">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex min-w-0 items-end gap-4">
            <Image src={avatar(indexFor(p.handle))} alt="" width={128} height={128} className="h-24 w-24 rounded-full border-4 border-ink object-cover lg:h-32 lg:w-32" />
            <div className="min-w-0 pb-1">
              <TileChip>Preview</TileChip>
              <h1 className="ink-display mt-2 break-words text-[32px] xs:text-[44px] lg:text-[80px]">{name}</h1>
              <p className="text-sm text-chalk-muted">{p.city} · Plays {p.primaryGame} · Joined {p.joinedDate ?? '2026'}</p>
            </div>
          </div>
          <div className="flex gap-2">
            <button type="button" onClick={() => toast({ title: 'Follow opens at launch', variant: 'info' })} className="ink-focus min-h-12 rounded-ink bg-yellow px-6 text-sm font-bold uppercase tracking-[0.04em] text-ink">Follow</button>
            {stream && <Link href={`/streams/${stream.id}`} className="ink-focus flex min-h-12 items-center rounded-ink border-2 border-chalk px-6 text-sm font-bold uppercase tracking-[0.04em]">Watch</Link>}
          </div>
        </div>

        <dl className="tabular grid grid-cols-2 gap-px border border-line bg-line lg:grid-cols-5">
          <div className="col-span-2 flex items-center gap-3 bg-graphite p-4 lg:col-span-1">
            <RankEmblem tier={p.tier} size={36} />
            <div><dt className="text-xs text-muted">{tierLabel(p.tier)}</dt><dd className="font-bold">{elo.toLocaleString('en-NG')} ELO</dd></div>
          </div>
          {stats.map(([k, v]) => <div key={k} className="bg-graphite p-4"><dt className="text-xs text-muted">{k}</dt><dd className="ink-display mt-1 text-[28px] leading-none">{v}</dd></div>)}
        </dl>

        <div className="pb-16 lg:pb-[88px]">
          <Tabs label="Profile sections" value={tab} onChange={setTab} tabs={[
            { value: 'overview', label: 'Overview', content: overview },
            { value: 'matches', label: 'Matches', content: matchList },
            { value: 'achievements', label: 'Achievements', content: trophyList },
            { value: 'about', label: 'About', content: <p className="max-w-2xl text-[15px] leading-relaxed text-chalk-muted">{p.bio}</p> },
          ]} />
          <p className="mt-6 text-xs text-faint">Sample player. Real profiles open with accounts.</p>
        </div>
      </Gutter>
    </>
  )
}
