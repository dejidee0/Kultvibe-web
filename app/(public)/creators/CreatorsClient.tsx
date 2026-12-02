'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useMemo, useState } from 'react'
import { FilterChips } from '@/components/ui/Chip'
import { EmptyState } from '@/components/ui/States'
import { toast } from '@/components/ui/Toast'
import { handleOf } from '@/components/site/Cards'
import { WaitlistButton } from '@/components/site/GetInEarly'
import { Eyebrow, Gutter, SceneTile, TileChip } from '@/components/site/Kit'
import { creatorsData } from '@/lib/creatorsData'
import { avatar, indexFor, scene } from '@/lib/media'
import { streamsData } from '@/lib/streamsData'

// Reference: CreatorsMobile / CreatorsDesktop. Sample creators (labelled Preview).

const filters = [
  { value: 'all', label: 'All' }, { value: 'live', label: 'Streaming' }, { value: 'Gaming', label: 'Gaming' },
  { value: 'Music', label: 'Music' }, { value: 'Lifestyle', label: 'Lifestyle' }, { value: 'verified', label: 'Open to deals' },
]

export default function CreatorsClient() {
  const [filter, setFilter] = useState('all')
  const streamIds = useMemo(() => new Set(streamsData.filter(s => s.isLive).map(s => s.id)), [])
  const list = creatorsData.filter(c =>
    filter === 'all' || (filter === 'live' ? streamIds.has(c.id) : filter === 'verified' ? c.verified : c.vertical.startsWith(filter)))

  return (
    <Gutter className="pb-16 pt-10 lg:pb-[88px] lg:pt-16">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <Eyebrow>Stream · Earn</Eyebrow>
          <h1 className="ink-display mt-2 text-[60px] lg:text-[120px]">Creators</h1>
          <p className="mt-3 text-base leading-relaxed text-chalk-muted lg:text-lg">Stream on KultVibe, get gifted by fans and qualify for brand deals at 500 followers, 10 streams and 30 days on the platform.</p>
        </div>
        <WaitlistButton userHint="Creator">Become a creator</WaitlistButton>
      </div>

      <div className="mt-8"><FilterChips label="Filter creators" options={filters} value={filter} onChange={setFilter} /></div>

      {list.length === 0 ? <div className="mt-8"><EmptyState title="No creators here yet" body="Try another filter." /></div> : (
        <ul className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
          {list.map(c => {
            const href = streamIds.has(c.id) ? `/streams/${c.id}` : undefined
            const body = (
              <>
                <SceneTile src={scene(indexFor(c.id))} cut="none" className="h-[110px]" sizes="(min-width: 1024px) 25vw, 100vw">
                  <TileChip className="absolute left-3 top-3">Preview</TileChip>
                </SceneTile>
                <div className="flex flex-1 flex-col gap-1 px-4 pb-4">
                  <Image src={avatar(indexFor(c.name))} alt="" width={64} height={64} className="-mt-8 mb-1 h-16 w-16 rounded-full border-4 border-graphite object-cover" />
                  <div className="truncate text-[17px] font-bold">{handleOf(c.name)}</div>
                  <div className="tabular text-[13px] text-muted">{c.game} · {c.city} · {c.followers} followers</div>
                </div>
              </>
            )
            return (
              <li key={c.id} className="flex flex-col border border-line bg-graphite">
                {href ? <Link href={href} className="ink-focus flex flex-1 flex-col">{body}</Link> : <div className="flex flex-1 flex-col">{body}</div>}
                <div className="px-4 pb-4">
                  <button type="button" onClick={() => toast({ title: 'Follow opens at launch', variant: 'info' })} className="ink-focus min-h-11 w-full rounded-ink border border-line text-sm font-bold uppercase tracking-[0.04em] hover:border-yellow">Follow</button>
                </div>
              </li>
            )
          })}
        </ul>
      )}
      <p className="mt-6 text-xs text-faint">Sample creators shown.</p>
    </Gutter>
  )
}
