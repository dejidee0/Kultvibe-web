'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useMemo, useState } from 'react'
import PreviewVideo from '@/components/stream/PreviewVideo'
import { FilterChips } from '@/components/ui/Chip'
import { EmptyState } from '@/components/ui/States'
import VerticalSnapFeed from '@/components/ui/VerticalSnapFeed'
import { handleOf, StreamTile } from '@/components/site/Cards'
import { Gutter, SceneTile, SectionHead, TileChip } from '@/components/site/Kit'
import { avatar, indexFor, scene } from '@/lib/media'
import { streamsData } from '@/lib/streamsData'

// Reference: StreamsMobile / StreamsDesktop, and L1LiveFeed for the mobile vertical feed.
// Sample streams carry a Preview label and no viewer counts (SRS STR-15).

const categories = [
  { value: 'all', label: 'All' },
  { value: 'Gaming', label: 'Gaming' },
  { value: 'Music', label: 'Music' },
  { value: 'Tech', label: 'Tech' },
  { value: 'Lifestyle', label: 'Lifestyle' },
]

const recent = [
  { title: 'Naija Royale grand final', who: 'trapmaster', length: '3:42:10' },
  { title: 'Lagos Cup group stage', who: 'queenpixel', length: '2:15:44' },
  { title: 'Arena King promotion match', who: 'shadow_ng', length: '1:08:02' },
  { title: 'Kult Queen gift reaction', who: 'ngozi', length: '0:12:31' },
]

export default function StreamsClient({ initialCategory }: { initialCategory?: string }) {
  const [category, setCategory] = useState(categories.some(c => c.value === initialCategory) ? initialCategory! : 'all')
  const live = streamsData.filter(s => s.isLive)
  const featured = live.find(s => s.videoSrc && s.posterSrc) ?? live[0]
  const list = useMemo(() => live.filter(s => s !== featured && (category === 'all' || s.category.startsWith(category))), [live, featured, category])
  const feed = live.filter(s => s.posterSrc).slice(0, 6)

  return (
    <>
      {/* Mobile: vertical swipe feed (L1LiveFeed), with up/down buttons as the fallback */}
      <section aria-label="Live feed" className="lg:hidden">
        <VerticalSnapFeed
          label="Live feed: swipe up for the next stream"
          height="calc(100dvh - 68px - 65px - env(safe-area-inset-bottom))"
          items={feed.map(s => ({
            id: s.id,
            poster: s.posterSrc!,
            posterAlt: `Preview frame from ${s.title}`,
            video: s.mobileSrc,
            content: (
              <div className="flex flex-col gap-2 pr-14">
                <div className="flex items-center gap-2">
                  <Image src={avatar(indexFor(s.streamer))} alt="" width={36} height={36} className="h-9 w-9 rounded-full object-cover" />
                  <span className="font-bold">{handleOf(s.streamer)}</span>
                  <TileChip>Preview</TileChip>
                </div>
                <div className="ink-display text-[30px]">{s.title.split('—')[0].trim()}</div>
                <div className="text-[13px] text-chalk-muted">{s.game}</div>
                <Link href={`/streams/${s.id}`} className="ink-focus mt-1 inline-flex min-h-touch w-fit items-center rounded-ink bg-yellow px-5 text-sm font-bold uppercase tracking-[0.04em] text-ink">Watch</Link>
              </div>
            ),
          }))}
        />
      </section>

      {/* Desktop: featured stream */}
      {featured && (
        <Gutter className="hidden pt-10 lg:block">
          <Link href={`/streams/${featured.id}`} className="ink-focus group grid overflow-hidden border border-line bg-graphite lg:grid-cols-[1.4fr_1fr]">
            <div className="relative aspect-video bg-video">
              {featured.videoSrc && featured.posterSrc
                ? <PreviewVideo videoSrc={featured.videoSrc} mobileSrc={featured.mobileSrc} posterSrc={featured.posterSrc} title={featured.title} sizes="60vw" mode="featured" priority />
                : <SceneTile src={scene(0)} cut="none" className="absolute inset-0" />}
              <TileChip className="absolute left-4 top-4 z-10">Preview</TileChip>
            </div>
            <div className="flex flex-col gap-4 p-8">
              <div className="text-xs font-bold uppercase tracking-[0.14em] text-muted">Featured stream</div>
              <h2 className="ink-display text-[48px]">{featured.title.split('—')[0].trim()}</h2>
              <div className="flex items-center gap-3">
                <Image src={avatar(indexFor(featured.streamer))} alt="" width={48} height={48} className="h-12 w-12 rounded-full object-cover" />
                <div><div className="font-bold">{handleOf(featured.streamer)}</div><div className="tabular text-[13px] text-muted">{featured.game} · {featured.followers} followers</div></div>
              </div>
              <p className="text-[15px] leading-relaxed text-chalk-muted">{featured.bio}</p>
              <span className="ink-arena-cut mt-auto inline-flex min-h-12 w-fit items-center bg-yellow pl-6 pr-9 text-sm font-bold uppercase tracking-[0.04em] text-ink">Watch now</span>
            </div>
          </Link>
        </Gutter>
      )}

      <Gutter className="flex flex-col gap-5 pb-12 pt-10 lg:gap-6 lg:pb-[72px] lg:pt-14">
        <div className="flex items-baseline justify-between gap-4">
          <h1 className="ink-display text-[40px] lg:text-[56px]">Live now <span className="tabular text-muted">{live.length}</span></h1>
          <span className="text-xs text-faint">Sample streams</span>
        </div>
        <FilterChips label="Filter streams" options={categories} value={category} onChange={setCategory} />
        {list.length === 0
          ? <EmptyState title="Nobody's live" body="Nothing in this category right now. Try another." />
          : <div className="grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-5">{list.map((s, i) => <StreamTile key={s.id} s={s} index={i + 1} />)}</div>}
      </Gutter>

      <Gutter as="section" className="pb-16 lg:pb-[88px]">
        <SectionHead size="sm" title="Recent broadcasts" />
        <div className="no-scrollbar mt-4 flex snap-x snap-mandatory gap-4 overflow-x-auto lg:grid lg:grid-cols-4 lg:gap-5 lg:overflow-visible">
          {recent.map((v, i) => (
            <div key={v.title} className="flex w-[240px] flex-none snap-start flex-col gap-2 lg:w-auto">
              <SceneTile src={scene(i + 4)} className="h-[130px] lg:h-[150px]" sizes="(min-width: 1024px) 25vw, 240px">
                <TileChip tone="dark" className="tabular absolute bottom-2.5 right-2.5">{v.length}</TileChip>
                <TileChip className="absolute left-2.5 top-2.5">Preview</TileChip>
              </SceneTile>
              <div className="truncate text-sm font-bold">{v.title}</div>
              <div className="text-xs text-muted">{v.who}</div>
            </div>
          ))}
        </div>
      </Gutter>
    </>
  )
}
