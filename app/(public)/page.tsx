import Image from 'next/image'
import Link from 'next/link'
import type { Metadata } from 'next'
import { brand } from '@/lib/brand'
import { heroImages, scene, tierLabel } from '@/lib/media'
import { getWaitlistCount, waitlistCountCopy } from '@/lib/waitlistStats'
import { getTournamentById, tournamentsData } from '@/lib/tournamentsData'
import { streamsData } from '@/lib/streamsData'
import { leaderboardData } from '@/lib/leaderboardData'
import { Eyebrow, GiftGrid, Gutter, Meter, SceneTile, SectionHead, TileChip } from '@/components/site/Kit'
import GetInEarly, { WaitlistButton } from '@/components/site/GetInEarly'

// Reference: HomeMobile (390, primary) and HomeDesktop (1440).
export const metadata: Metadata = { title: brand.siteTitle, description: brand.siteDescription }

export default async function Homepage() {
  const count = await getWaitlistCount()
  const featured = getTournamentById('cs2-africa') ?? tournamentsData[0]
  const taken = featured.totalSpots - featured.spotsLeft
  const live = streamsData.filter(s => s.isLive).slice(0, 3)
  const top = leaderboardData.slice(0, 4)

  return (
    <>
      {/* Hero */}
      <section aria-labelledby="hero-heading" className="relative overflow-hidden">
        {/* LCP element: preloaded with high fetch priority, sized for the viewport, lighter quality for the full-bleed crop. */}
        <Image src={heroImages.home} alt="" fill priority fetchPriority="high" quality={60} sizes="100vw" className="object-cover object-top lg:object-center" />
        <div aria-hidden className="absolute inset-0 bg-[linear-gradient(180deg,rgba(12,12,13,.35),#0C0C0D_70%)] lg:bg-[linear-gradient(90deg,#0C0C0D_30%,rgba(12,12,13,.55)_70%,rgba(12,12,13,.85))]" />
        <Gutter className="relative grid gap-10 pb-12 pt-[200px] lg:grid-cols-[1.15fr_.85fr] lg:items-center lg:gap-14 lg:py-[88px]">
          <div>
            <Eyebrow>{brand.home.eyebrow}</Eyebrow>
            <h1 id="hero-heading" className="ink-display mt-3.5 text-[76px] leading-[0.9] xs:text-[96px] sm:text-[104px] lg:mt-5 lg:text-[136px] desk:text-[176px]">
              {brand.home.heroLines[0]}<br />{brand.home.heroLines[1]}<br /><span className="text-yellow">{brand.home.heroLines[2]}</span>
            </h1>
            <p className="mt-5 max-w-[540px] text-[17px] leading-normal text-chalk-muted lg:mt-7 lg:text-xl">{brand.home.heroBody}</p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:gap-4">
              <WaitlistButton>{brand.cta.joinWaitlist}</WaitlistButton>
              <Link href="/compete" className="ink-focus inline-flex min-h-[52px] items-center rounded-ink border-2 border-chalk px-7 text-base font-bold uppercase tracking-[0.04em] hover:bg-chalk/10 md:min-h-14">{brand.cta.seeTournaments}</Link>
            </div>
          </div>

          {/* Featured tournament (chalk card) */}
          <Link href={`/compete/${featured.id}`} className="ink-focus ink-cut-md group flex flex-col gap-2.5 bg-chalk p-3.5 pb-5 text-ink lg:ink-cut-lg lg:gap-3.5 lg:p-5">
            <SceneTile src={scene(0)} cut="none" className="h-[170px] lg:h-[300px]" sizes="(min-width: 1024px) 40vw, 100vw">
              <TileChip tone="brand" className="absolute left-2.5 top-2.5 lg:left-3.5 lg:top-3.5">{brand.home.featuredLabel}</TileChip>
            </SceneTile>
            <div className="ink-display text-[30px] lg:text-[40px]">{featured.name}</div>
            <div className="tabular flex justify-between gap-3 text-sm font-semibold lg:text-[15px]">
              <span>Prize pool {featured.prize}</span><span>Starts {featured.startDate}</span>
            </div>
            <Meter value={(taken / featured.totalSpots) * 100} label={`${taken} of ${featured.totalSpots} slots taken`} />
            <div className="tabular text-xs text-faint lg:text-[13px]">{taken} of {featured.totalSpots} slots taken · {brand.sampleNote}</div>
          </Link>
        </Gutter>
      </section>

      {/* Pillars */}
      <section aria-label="Compete, Stream, Earn" className="lg:bg-graphite">
        <Gutter className="grid gap-4 pb-2 pt-14 lg:grid-cols-3 lg:gap-6 lg:py-[72px]">
          {brand.home.pillars.map(p => (
            <Link key={p.key} href={p.href} className="ink-focus group flex flex-col gap-2.5 border-t-4 bg-graphite p-6 lg:min-h-[280px] lg:gap-3.5 lg:bg-ink lg:p-8" style={{ borderTopColor: p.accent }}>
              <h2 className="ink-display text-[44px] lg:text-[56px]" style={{ color: p.accent }}>{p.title}</h2>
              <p className="flex-1 text-base leading-normal text-chalk-muted lg:text-[17px]">{p.body}</p>
              <span className="text-[13px] font-bold uppercase tracking-[0.06em] text-yellow group-hover:underline lg:text-sm">{p.cta}</span>
            </Link>
          ))}
        </Gutter>
      </section>

      {/* Live now (sample streams: labelled Preview, no viewer counts) */}
      <section aria-labelledby="live-heading">
        <Gutter className="flex flex-col gap-5 pt-14 lg:gap-8 lg:py-[88px]">
          <SectionHead title={<span id="live-heading">{brand.home.liveNow}</span>} href="/streams" linkLabel={brand.home.allStreams} />
        </Gutter>
        <div className="no-scrollbar mx-auto flex max-w-[1440px] snap-x snap-mandatory gap-3.5 overflow-x-auto px-5 pb-2 pt-5 md:px-10 lg:grid lg:grid-cols-3 lg:gap-6 lg:overflow-visible lg:pt-0 desk:px-20">
          {live.map((s, i) => (
            <Link key={s.id} href={`/streams/${s.id}`} className="ink-focus group flex w-[260px] flex-none snap-start flex-col gap-2.5 lg:w-auto lg:gap-3">
              <SceneTile src={scene(i)} className="h-[146px] lg:h-[200px] lg:ink-cut-md" sizes="(min-width: 1024px) 30vw, 260px">
                <TileChip className="absolute left-2.5 top-2.5">Preview</TileChip>
              </SceneTile>
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="truncate text-base font-bold lg:text-[17px]">{s.streamer.replace(/^@/, '')}</div>
                  <div className="truncate text-[13px] text-muted lg:text-sm">{s.game} · {s.title.split('—')[0].trim()}</div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* How earning works (chalk band) */}
      <section id="earn" aria-labelledby="earn-heading" className="mt-14 bg-chalk text-ink lg:mt-0">
        <Gutter className="grid gap-5 py-14 lg:grid-cols-[.9fr_1.1fr] lg:gap-16 lg:py-[88px]">
          <div className="flex flex-col gap-4 lg:gap-5">
            <div className="text-xs font-bold uppercase tracking-[0.14em] text-cream-muted lg:text-[13px]">{brand.home.earnEyebrow}</div>
            <h2 id="earn-heading" className="ink-display text-[56px] lg:text-[72px]">{brand.home.earnTitle[0]}<br />{brand.home.earnTitle[1]}</h2>
            <p className="text-base leading-normal text-line lg:text-lg">{brand.home.earnBody}</p>
          </div>
          <div className="lg:hidden"><GiftGrid compact /></div>
          <div className="hidden lg:block"><GiftGrid /></div>
        </Gutter>
      </section>

      {/* Top players + brands */}
      <Gutter className="grid gap-14 pt-14 lg:grid-cols-2 lg:gap-14 lg:py-[88px]">
        <section aria-labelledby="top-heading" className="flex flex-col gap-2.5 lg:gap-5">
          <SectionHead title={<span id="top-heading">{brand.home.topPlayers}</span>} href="/leaderboards" linkLabel={brand.home.fullLeaderboard} />
          <ol className="flex flex-col gap-2.5">
            {top.map(p => (
              <li key={p.rank} className="flex min-h-12 items-center gap-3 bg-graphite px-3.5 py-3 lg:gap-4 lg:px-4 lg:py-3.5">
                <span className="ink-display tabular w-6 text-2xl text-yellow lg:w-9 lg:text-[28px]">{p.rank}</span>
                <span className="min-w-0 flex-1 truncate text-[15px] font-bold lg:text-base">{p.name.replace(/^@/, '')}</span>
                <span className="hidden text-xs font-bold uppercase tracking-[0.06em] text-muted lg:inline">{tierLabel(p.tier)}</span>
                <span className="tabular text-[15px] font-bold lg:w-24 lg:text-right">₦{p.earnings.allTime.toLocaleString('en-NG')}</span>
              </li>
            ))}
          </ol>
          <p className="text-xs text-faint">{brand.sampleNote}</p>
        </section>

        <section aria-labelledby="brands-heading" className="ink-cut-md flex flex-col gap-3.5 border border-line bg-graphite px-6 py-7 lg:ink-cut-lg lg:gap-[18px] lg:p-10">
          <div className="text-xs font-bold uppercase tracking-[0.14em] lg:text-[13px]">{brand.home.brandsEyebrow}</div>
          <h2 id="brands-heading" className="ink-display text-[40px] lg:text-[56px]">{brand.home.brandsTitle}</h2>
          <p className="text-[15px] leading-normal lg:text-[17px]">{brand.home.brandsBody}</p>
          <div className="mb-4 lg:mb-0"><WaitlistButton variant="dark" size="md" userHint="Brand">{brand.home.brandsCta}</WaitlistButton></div>
        </section>
      </Gutter>

      <div className="mt-14 lg:mt-0">
        <GetInEarly countCopy={waitlistCountCopy(count)} />
      </div>
    </>
  )
}
