'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useState } from 'react'
import BottomSheet from '@/components/ui/BottomSheet'
import Tabs from '@/components/ui/Tabs'
import { Gutter, Meter, TileChip } from '@/components/site/Kit'
import { StreamTile } from '@/components/site/Cards'
import { WaitlistButton } from '@/components/site/GetInEarly'
import { scene } from '@/lib/media'
import { streamsData } from '@/lib/streamsData'
import type { TournamentData } from '@/lib/tournamentsData'

// Reference: TourneyMobile / TourneyDesktop. Registration is not live yet, so the register
// button explains that instead of taking money (money moves only after launch, via slide-to-confirm).

const sampleTeams = [
  { name: 'Lagos Wolves', elo: 1640 }, { name: 'Shadow Five', elo: 1612 }, { name: 'Abuja Aces', elo: 1488 },
  { name: 'Port Harcourt Kings', elo: 1402 }, { name: 'Kano Strikers', elo: 1390 }, { name: 'Ibadan Rush', elo: 1355 },
  { name: 'Enugu Eagles', elo: 1320 }, { name: 'Benin Blaze', elo: 1298 },
]

export default function TournamentDetailClient({ tournament: t }: { tournament: TournamentData }) {
  const [tab, setTab] = useState('overview')
  const [registerOpen, setRegisterOpen] = useState(false)
  const taken = t.totalSpots - t.spotsLeft
  const streams = streamsData.filter(s => s.game === t.game).slice(0, 3)

  const overview = (
    <div className="flex flex-col gap-8">
      <dl className="tabular grid grid-cols-2 gap-px border border-line bg-line sm:grid-cols-4">
        {[['Format', t.format], ['Platform', t.platform], ['Starts', t.startDate], ['Entry', t.entryFee]].map(([k, v]) => (
          <div key={k} className="bg-graphite p-4"><dt className="text-xs text-muted">{k}</dt><dd className="mt-1 text-[15px] font-bold">{v}</dd></div>
        ))}
      </dl>
      <p className="max-w-2xl text-base leading-relaxed text-chalk-muted">{t.description}</p>
      <section aria-labelledby="split-h">
        <h2 id="split-h" className="ink-display text-[28px] lg:text-[32px]">Prize split</h2>
        <ol className="mt-3 flex flex-col gap-2">
          {t.prizeBreakdown.map(p => (
            <li key={p.place} className="tabular flex min-h-12 items-center justify-between bg-graphite px-4"><span className="font-bold">{p.place}</span><span className="font-bold text-money">{p.amount}</span></li>
          ))}
        </ol>
        <p className="mt-3 text-[13px] leading-normal text-muted">Prize pool is 90% of entry fees plus sponsor money. Paid to winners&apos; wallets within 24 hours of the final.</p>
      </section>
      <section aria-labelledby="rules-h">
        <h2 id="rules-h" className="ink-display text-[28px] lg:text-[32px]">Key rules</h2>
        <ul className="mt-3 flex list-disc flex-col gap-2 pl-5 text-[15px] leading-relaxed text-chalk-muted">
          {t.rules.slice(0, 4).map(r => <li key={r}>{r}</li>)}
        </ul>
        <button type="button" onClick={() => setTab('rules')} className="ink-focus mt-3 min-h-touch text-sm font-bold uppercase tracking-[0.06em] text-yellow">Read full rules</button>
      </section>
    </div>
  )

  const bracket = (
    <div className="no-scrollbar overflow-x-auto">
      <div className="grid min-w-[560px] grid-cols-3 gap-6">
        {[['Quarter-finals', 4], ['Semi-finals', 2], ['Final', 1]].map(([round, n], r) => (
          <div key={round as string} className="flex flex-col justify-around gap-4">
            <div className="text-xs font-bold uppercase tracking-[0.14em] text-muted">{round}</div>
            {Array.from({ length: n as number }, (_, i) => (
              <div key={i} className="border border-line bg-graphite">
                {[0, 1].map(k => {
                  const team = r === 0 ? sampleTeams[i * 2 + k] : undefined
                  return <div key={k} className="flex min-h-11 items-center justify-between border-b border-line px-3 text-sm last:border-b-0"><span className={team ? 'font-semibold' : 'text-faint'}>{team?.name ?? 'To be decided'}</span><span className="tabular text-muted">{team ? '–' : ''}</span></div>
                })}
              </div>
            ))}
          </div>
        ))}
      </div>
      <p className="mt-3 text-xs text-faint">Sample bracket. The real bracket is drawn automatically when the tournament starts.</p>
    </div>
  )

  const teams = (
    <ol className="flex flex-col gap-2">
      {sampleTeams.map((team, i) => (
        <li key={team.name} className="tabular flex min-h-12 items-center gap-3 bg-graphite px-4">
          <span className="ink-display w-6 text-xl text-yellow">{i + 1}</span><span className="flex-1 font-bold">{team.name}</span><span className="text-sm text-muted">{team.elo.toLocaleString('en-NG')} avg ELO</span>
        </li>
      ))}
    </ol>
  )

  const rules = <ol className="flex list-decimal flex-col gap-3 pl-5 text-[15px] leading-relaxed text-chalk-muted">{t.rules.map(r => <li key={r}>{r}</li>)}</ol>

  const streamList = streams.length ? (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">{streams.map((s, i) => <StreamTile key={s.id} s={s} index={i} size="sm" />)}</div>
  ) : <p className="text-chalk-muted">The final is streamed live on KultVibe.</p>

  return (
    <>
      <section className="relative overflow-hidden">
        <Image src={scene(0)} alt="" fill priority sizes="100vw" className="object-cover" />
        <div aria-hidden className="absolute inset-0 bg-[linear-gradient(180deg,rgba(12,12,13,.45),#0C0C0D_92%)]" />
        <Gutter className="relative flex flex-col gap-3 pb-8 pt-6 lg:pb-12 lg:pt-10">
          <Link href="/compete" className="ink-focus flex min-h-touch w-fit items-center text-sm font-semibold text-chalk-muted hover:text-chalk">← All tournaments</Link>
          <div className="mt-24 flex flex-wrap gap-2 lg:mt-32">
            <TileChip tone="money">Registration open</TileChip><TileChip tone="dark">{t.game}</TileChip><TileChip>Preview</TileChip>
          </div>
          <h1 className="ink-display text-[48px] lg:text-[96px]">{t.name}</h1>
          <p className="text-sm text-chalk-muted">Hosted by <b className="text-chalk">Lagos Esports League</b> · Sample organiser</p>
        </Gutter>
      </section>

      <Gutter className="grid gap-8 pb-16 lg:grid-cols-[1fr_380px] lg:gap-12 lg:pb-[88px]">
        <div className="min-w-0">
          <Tabs label="Tournament sections" value={tab} onChange={setTab} tabs={[
            { value: 'overview', label: 'Overview', content: overview },
            { value: 'bracket', label: 'Bracket', content: bracket },
            { value: 'teams', label: 'Teams', content: teams },
            { value: 'rules', label: 'Rules', content: rules },
            { value: 'streams', label: 'Streams', content: streamList },
          ]} />
        </div>

        <aside aria-label="Registration" className="flex h-fit flex-col gap-4 border border-line bg-graphite p-5 lg:sticky lg:top-28 lg:p-6">
          <div className="text-xs font-bold uppercase tracking-[0.14em] text-muted">Prize pool</div>
          <div className="ink-display tabular text-[56px] leading-none text-money">{t.prize}</div>
          <div className="tabular flex justify-between text-sm"><span className="text-muted">Entry per team</span><b>{t.entryFee}</b></div>
          <Meter value={(taken / t.totalSpots) * 100} track="bg-line" label={`${taken} of ${t.totalSpots} slots taken`} />
          <div className="tabular text-sm text-chalk-muted">{taken} of {t.totalSpots} slots · starts {t.startDate}</div>
          <button type="button" onClick={() => setRegisterOpen(true)} className="ink-focus ink-arena-cut min-h-14 bg-yellow pr-4 text-base font-extrabold uppercase tracking-[0.04em] text-ink hover:brightness-110">Register your team</button>
          <p className="text-xs leading-normal text-muted">You pay from your wallet or by card. Full refund if the tournament is cancelled.</p>
        </aside>
      </Gutter>

      <BottomSheet open={registerOpen} onClose={() => setRegisterOpen(false)} title="Registration opens at launch">
        <div className="flex flex-col gap-4 pb-2">
          <p className="text-[15px] leading-relaxed text-chalk-muted">This is a preview tournament. Join the waitlist and we will email you when real tournaments open for registration.</p>
          <WaitlistButton size="md">Join the waitlist</WaitlistButton>
        </div>
      </BottomSheet>
    </>
  )
}
