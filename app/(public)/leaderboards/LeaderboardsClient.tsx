'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useMemo, useState } from 'react'
import { FilterChips } from '@/components/ui/Chip'
import Tabs from '@/components/ui/Tabs'
import { handleOf } from '@/components/site/Cards'
import { Eyebrow, Gutter, RankEmblem } from '@/components/site/Kit'
import { brand } from '@/lib/brand'
import { creatorsData } from '@/lib/creatorsData'
import { leaderboardData, type LeaderboardPlayer } from '@/lib/leaderboardData'
import { avatar, indexFor, rankTiers, tierLabel } from '@/lib/media'
import { getPlayerByHandle } from '@/lib/playersData'
import { cn } from '@/lib/cn'

// Reference: LeaderMobile / LeaderDesktop. All figures are sample data.

const games = [
  { value: 'all', label: 'All games' }, { value: 'CS2', label: 'CS2' }, { value: 'EA FC', label: 'FC 26' },
  { value: 'PUBG', label: 'PUBG Mobile' }, { value: 'COD', label: 'CODM' }, { value: 'Free Fire', label: 'Free Fire' },
]

/** Sample ELO: the tier floor plus a stable offset, so the table reads like the board. */
function sampleElo(p: LeaderboardPlayer) {
  const floor = rankTiers.find(t => t.key === p.tier)?.min ?? 1000
  return floor + (indexFor(p.name) % 140)
}

function profileHref(name: string) {
  return getPlayerByHandle(handleOf(name)) ? `/players/${handleOf(name)}` : undefined
}

function Podium({ rows }: { rows: { name: string; tier: string; elo: number }[] }) {
  const order = [rows[1], rows[0], rows[2]].filter(Boolean)
  return (
    <ol className="grid grid-cols-3 items-end gap-2 lg:gap-6">
      {order.map(r => {
        const place = rows.indexOf(r) + 1
        return (
          <li key={r.name} className={cn('flex flex-col items-center gap-2 border border-line bg-graphite px-2 pb-4 pt-5 text-center', place === 1 && 'border-yellow lg:pb-8 lg:pt-8')}>
            <Image src={avatar(indexFor(r.name))} alt="" width={64} height={64} className={cn('rounded-full object-cover', place === 1 ? 'h-16 w-16 lg:h-20 lg:w-20' : 'h-12 w-12 lg:h-16 lg:w-16')} />
            <div className="w-full truncate text-sm font-bold lg:text-base">{handleOf(r.name)}</div>
            <div className="text-[10px] font-bold uppercase tracking-[0.08em] text-muted lg:text-xs">{tierLabel(r.tier)}</div>
            <div className="tabular text-xs text-chalk-muted lg:text-sm">{r.elo.toLocaleString('en-NG')} ELO</div>
            <div className="ink-display text-[32px] text-yellow lg:text-[44px]">{place}</div>
          </li>
        )
      })}
    </ol>
  )
}

export default function LeaderboardsClient() {
  const [board, setBoard] = useState('players')
  const [game, setGame] = useState('all')

  const players = useMemo(() => leaderboardData
    .filter(p => game === 'all' || p.game.includes(game))
    .map(p => ({ ...p, elo: sampleElo(p) }))
    .sort((a, b) => b.elo - a.elo), [game])

  const table = (
    <div className="flex flex-col gap-6">
      <FilterChips label="Filter by game" options={games} value={game} onChange={setGame} />
      {players.length >= 3 && <Podium rows={players.slice(0, 3)} />}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[520px] border-collapse text-left text-sm">
          <thead>
            <tr className="text-xs uppercase tracking-[0.1em] text-muted">
              <th scope="col" className="py-3 pr-2 font-bold">#</th><th scope="col" className="py-3 font-bold">Player</th>
              <th scope="col" className="py-3 font-bold">Rank</th><th scope="col" className="py-3 text-right font-bold">ELO</th>
              <th scope="col" className="py-3 text-right font-bold">Win rate</th><th scope="col" className="py-3 text-right font-bold">Change</th>
            </tr>
          </thead>
          <tbody className="tabular">
            {players.slice(3).map((p, i) => {
              const href = profileHref(p.name)
              const name = handleOf(p.name)
              return (
                <tr key={p.name} className="border-t border-line">
                  <td className="py-3 pr-2 font-bold text-muted">{i + 4}</td>
                  <td className="py-3">
                    <span className="flex items-center gap-3">
                      <Image src={avatar(indexFor(p.name))} alt="" width={32} height={32} className="h-8 w-8 rounded-full object-cover" />
                      {href ? <Link href={href} className="ink-focus font-bold hover:text-yellow">{name}</Link> : <span className="font-bold">{name}</span>}
                    </span>
                  </td>
                  <td className="py-3 text-xs font-bold uppercase tracking-[0.06em] text-muted">{tierLabel(p.tier)}</td>
                  <td className="py-3 text-right font-bold">{p.elo.toLocaleString('en-NG')}</td>
                  <td className="py-3 text-right">{p.winRate}</td>
                  <td className={cn('py-3 text-right font-bold', p.trend === 'up' ? 'text-money' : p.trend === 'down' ? 'text-error' : 'text-muted')}>
                    {p.trend === 'up' ? '+' : p.trend === 'down' ? '−' : ''}{p.trendAmount}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      <p className="text-xs text-faint">{brand.sampleNote}. Your own rank appears here once accounts open.</p>
    </div>
  )

  const creators = (
    <ol className="flex flex-col gap-2">
      {[...creatorsData].sort((a, b) => b.followersNum - a.followersNum).slice(0, 10).map((c, i) => (
        <li key={c.id} className="tabular flex min-h-14 items-center gap-3 bg-graphite px-4">
          <span className="ink-display w-7 text-2xl text-yellow">{i + 1}</span>
          <Image src={avatar(indexFor(c.name))} alt="" width={32} height={32} className="h-8 w-8 rounded-full object-cover" />
          <span className="min-w-0 flex-1 truncate font-bold">{handleOf(c.name)}</span>
          <span className="text-sm text-muted">{c.followers} followers</span>
        </li>
      ))}
    </ol>
  )

  const gifters = (
    <ol className="flex flex-col gap-2">
      {['queenpixel', 'lagoswolf', 'kemi_plays', 'dayo', 'ngozi'].map((n, i) => (
        <li key={n} className="flex min-h-14 items-center gap-3 bg-graphite px-4">
          <span className="ink-display w-7 text-2xl text-yellow">{i + 1}</span>
          <span className="flex-1 font-bold">{n}</span><span className="text-xs text-faint">Sample</span>
        </li>
      ))}
    </ol>
  )

  return (
    <Gutter className="pb-16 pt-10 lg:pb-[88px] lg:pt-16">
      <Eyebrow>Season 1 · ends 31 March</Eyebrow>
      <div className="mt-2 flex items-end justify-between gap-4">
        <h1 className="ink-display text-[44px] xs:text-[56px] lg:text-[120px]">Leaderboards</h1>
        <div className="hidden pb-4 lg:block"><RankEmblem tier="ArenaKing" size={56} /></div>
      </div>
      <div className="mt-6">
        <Tabs label="Leaderboard" value={board} onChange={setBoard} tabs={[
          { value: 'players', label: 'Players', content: table },
          { value: 'creators', label: 'Creators', content: creators },
          { value: 'gifters', label: 'Gifters', content: gifters },
        ]} />
      </div>
    </Gutter>
  )
}
