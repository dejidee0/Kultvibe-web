'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import SnapCarousel from '@/components/ui/SnapCarousel'
import { DashTitle, Panel, PreviewLine, useDisplayHandle } from '@/components/dashboard/DashKit'
import { handleOf } from '@/components/site/Cards'
import { RankEmblem, SceneTile, TileChip } from '@/components/site/Kit'
import { naira, sampleAccount, sampleMyTournaments, sampleNextMatch } from '@/lib/dashboardSample'
import { avatar, indexFor, scene, tierLabel } from '@/lib/media'
import { streamsData } from '@/lib/streamsData'
import { tournamentsData } from '@/lib/tournamentsData'

// Reference: DashMobile / DashDesktop, L2DashSwipe (live stories + swipe cards).

export default function DashboardHome() {
  const router = useRouter()
  const handle = useDisplayHandle()
  const live = streamsData.filter(s => s.isLive).slice(0, 6)
  const recommended = tournamentsData.slice(1, 4)
  const m = sampleNextMatch
  const w = sampleAccount.wallet

  return (
    <div className="mx-auto max-w-[1200px]">
      <div className="text-sm text-muted">{new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}</div>
      <DashTitle><span className="lg:hidden">Hey, {handle}</span><span className="hidden lg:inline">Welcome back, {handle}</span></DashTitle>

      {/* Live stories (L2) */}
      <div className="no-scrollbar -mx-4 mb-6 flex gap-3 overflow-x-auto px-4 lg:hidden" aria-label="Streams">
        {live.map(s => (
          <Link key={s.id} href={`/streams/${s.id}`} className="ink-focus flex w-16 flex-none flex-col items-center gap-1">
            <Image src={avatar(indexFor(s.streamer))} alt="" width={64} height={64} className="h-16 w-16 rounded-full object-cover ring-2 ring-line ring-offset-2 ring-offset-ink" />
            <span className="w-full truncate text-center text-[11px]">{handleOf(s.streamer)}</span>
          </Link>
        ))}
      </div>

      {/* Swipe cards (L2): one per tournament, with dots and arrows as the fallback */}
      <div className="mb-6 lg:hidden">
        <SnapCarousel label="Your tournaments">
          {sampleMyTournaments.slice(0, 3).map((t, i) => (
            <Link key={t.id} href={t.href} className="ink-focus flex flex-col border border-line bg-graphite">
              <SceneTile src={scene(i)} cut="none" className="h-28"><TileChip tone={i === 0 ? 'brand' : 'money'} className="absolute left-2.5 top-2.5">{t.status}</TileChip></SceneTile>
              <div className="p-3"><div className="ink-display text-xl">{t.name}</div><div className="text-xs text-muted">{t.detail}</div></div>
            </Link>
          ))}
        </SnapCarousel>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr] lg:gap-5">
        <Panel title="Your next match" action={<span className="tabular text-xs font-bold text-yellow">{m.when}</span>}>
          <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 text-center">
            {[m.you, m.them].map((p, i) => (
              <div key={p.name} className={i === 1 ? 'order-3' : undefined}>
                <Image src={avatar(indexFor(p.name))} alt="" width={56} height={56} className="mx-auto h-14 w-14 rounded-full object-cover" />
                <div className="mt-2 truncate font-bold">{p.name}</div>
                <div className="tabular text-xs text-muted">{tierLabel(p.tier)} · {p.elo.toLocaleString('en-NG')}</div>
              </div>
            ))}
            <div className="ink-display order-2 text-2xl text-muted">VS</div>
          </div>
          <p className="mt-4 text-center text-sm text-chalk-muted">{m.tournament} · {m.round} · Best of {m.bestOf}</p>
          <div className="mt-4 flex flex-col gap-2 sm:flex-row">
            <Link href={`/dashboard/matches/${m.id}`} className="ink-focus ink-arena-cut flex min-h-12 flex-1 items-center justify-center bg-yellow pr-4 text-sm font-bold uppercase tracking-[0.04em] text-ink">Open match room</Link>
            <Link href="/compete/cs2-africa" className="ink-focus flex min-h-12 flex-1 items-center justify-center rounded-ink border-2 border-chalk text-sm font-bold uppercase tracking-[0.04em]">View bracket</Link>
          </div>
        </Panel>

        <Panel title="Wallet">
          <div className="ink-display tabular text-[48px] leading-none">{naira(w.available)}</div>
          <div className="tabular mt-1 text-sm font-semibold text-money">+{naira(w.weekIn)} this week</div>
          <dl className="tabular mt-4 grid grid-cols-2 gap-3 text-sm">
            <div><dt className="text-xs text-muted">Credits</dt><dd className="font-bold">{w.credits.toLocaleString('en-NG')} VC</dd></div>
            <div><dt className="text-xs text-muted">Pending</dt><dd className="font-bold">{naira(w.pending)}</dd></div>
          </dl>
          <div className="mt-4 flex gap-2">
            <button type="button" onClick={() => router.push('/dashboard/wallet')} className="ink-focus min-h-12 flex-1 rounded-ink bg-money text-sm font-bold uppercase text-money-ink">Withdraw</button>
            <button type="button" onClick={() => router.push('/dashboard/wallet')} className="ink-focus min-h-12 flex-1 rounded-ink border border-line text-sm font-bold uppercase">Buy credits</button>
          </div>
        </Panel>

        <Panel title="Rank">
          <Link href="/dashboard/rank" className="ink-focus flex items-center gap-4">
            <RankEmblem tier={sampleAccount.tier} size={48} />
            <div><div className="ink-display text-[28px]">{tierLabel(sampleAccount.tier)}</div><div className="tabular text-sm text-muted">{sampleAccount.elo.toLocaleString('en-NG')} ELO · {sampleAccount.eloToNext} to {sampleAccount.nextTier}</div></div>
          </Link>
        </Panel>

        <Panel title="My tournaments">
          <ul className="flex flex-col">
            {sampleMyTournaments.slice(0, 3).map(t => (
              <li key={t.id}><Link href={t.href} className="ink-focus flex min-h-12 items-center justify-between gap-3 border-b border-line last:border-b-0"><span className="truncate font-semibold">{t.name}</span><span className="flex-none text-[11px] font-bold uppercase tracking-[0.08em] text-muted">{t.status}</span></Link></li>
            ))}
          </ul>
        </Panel>
      </div>

      <section className="mt-8" aria-labelledby="rec-h">
        <div className="flex items-baseline justify-between"><h2 id="rec-h" className="ink-display text-[28px]">Recommended for you</h2><Link href="/compete" className="ink-focus flex min-h-touch items-center text-sm font-bold uppercase text-yellow">See all</Link></div>
        <div className="mt-3 grid gap-4 sm:grid-cols-3">
          {recommended.map((t, i) => (
            <Link key={t.id} href={`/compete/${t.id}`} className="ink-focus flex flex-col border border-line bg-graphite">
              <SceneTile src={scene(i + 3)} cut="none" className="h-32"><TileChip tone="money" className="absolute left-2.5 top-2.5">{t.entryFee === 'Free' ? 'Free' : 'Open'}</TileChip></SceneTile>
              <div className="p-3"><div className="font-bold">{t.name}</div><div className="tabular text-xs text-muted">Prize {t.prize} · Starts {t.startDate}</div></div>
            </Link>
          ))}
        </div>
      </section>
      <PreviewLine />
    </div>
  )
}
