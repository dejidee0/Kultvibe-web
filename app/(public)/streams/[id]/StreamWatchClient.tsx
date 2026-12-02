'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useState } from 'react'
import PreviewVideo from '@/components/stream/PreviewVideo'
import Tabs from '@/components/ui/Tabs'
import { handleOf, StreamTile } from '@/components/site/Cards'
import GiftSheet, { GiftPicker } from '@/components/site/GiftSheet'
import { Gutter, SceneTile, TileChip } from '@/components/site/Kit'
import { toast } from '@/components/ui/Toast'
import { avatar, indexFor, scene } from '@/lib/media'
import { streamsData, type StreamData } from '@/lib/streamsData'

// Reference: WatchMobile / WatchDesktop, D5SendGift, D9Chat, L6GiftCombo. Sample stream:
// labelled Preview, no viewer count or live timer; chat and gifting open at launch.

const sampleChat = [
  { who: 'lagoswolf', text: 'that flick was clean' },
  { who: 'queenpixel', text: 'sent Naija Lion ×3', gift: true },
  { who: 'trapmaster', text: 'keep it respectful in here', mod: true },
  { who: 'abuja_ace', text: 'GG, next round vs who?' },
  { who: 'kemi_plays', text: 'following since the qualifiers' },
  { who: 'dayo', text: 'drop the crosshair settings pls' },
  { who: 'queenpixel', text: 'sent Jollof Flame', gift: true },
]

function Chat({ className }: { className?: string }) {
  return (
    <div className={className}>
      <ul className="flex flex-col gap-2.5" aria-label="Sample chat">
        {sampleChat.map((m, i) => (
          <li key={i} className="text-sm leading-snug">
            <span className={m.mod ? 'font-bold text-ice' : 'font-bold text-chalk'}>{m.who}</span>{m.mod && <span className="ml-1 text-[11px] uppercase text-ice">mod</span>}{' '}
            <span className={m.gift ? 'font-semibold text-yellow' : 'text-chalk-muted'}>{m.text}</span>
          </li>
        ))}
      </ul>
      <form className="mt-4 flex gap-2" onSubmit={e => { e.preventDefault(); toast({ title: 'Chat opens at launch', description: 'This is a sample stream.', variant: 'info' }) }}>
        <label className="flex-1"><span className="sr-only">Message</span>
          <input placeholder="Say something" className="min-h-12 w-full rounded-ink border border-line bg-ink px-3.5 text-base text-chalk placeholder:text-faint focus:border-yellow focus:outline-none" />
        </label>
        <button type="submit" className="ink-focus min-h-12 rounded-ink bg-yellow px-4 text-sm font-bold uppercase text-ink">Send</button>
      </form>
      <p className="mt-2 text-xs text-faint">Sample messages. Live chat opens at launch.</p>
    </div>
  )
}

export default function StreamWatchClient({ stream: s }: { stream: StreamData }) {
  const [tab, setTab] = useState('chat')
  const [giftOpen, setGiftOpen] = useState(false)
  const more = streamsData.filter(x => x.id !== s.id && x.isLive).slice(0, 4)
  const title = s.title.split('—')[0].trim()

  const actions = (
    <div className="flex flex-wrap gap-2">
      <button type="button" onClick={() => toast({ title: 'Follow opens at launch', description: 'Join the waitlist to follow creators first.', variant: 'info' })} className="ink-focus min-h-12 rounded-ink bg-yellow px-5 text-sm font-bold uppercase tracking-[0.04em] text-ink">Follow</button>
      <button type="button" onClick={() => toast({ title: 'Subscriptions open at launch', variant: 'info' })} className="ink-focus min-h-12 rounded-ink border-2 border-chalk px-5 text-sm font-bold uppercase tracking-[0.04em]">Subscribe · ₦2,000</button>
      <button type="button" onClick={() => setGiftOpen(true)} className="ink-focus min-h-12 rounded-ink border border-line px-5 text-sm font-bold uppercase tracking-[0.04em] lg:hidden">Send a gift</button>
    </div>
  )

  return (
    <>
      <div className="mx-auto max-w-[1440px] lg:grid lg:grid-cols-[1fr_380px] lg:gap-6 lg:px-10 lg:pt-6 desk:px-20">
        <div className="min-w-0">
          <div className="relative aspect-video bg-video lg:border lg:border-line">
            {s.videoSrc && s.posterSrc
              ? <PreviewVideo videoSrc={s.videoSrc} mobileSrc={s.mobileSrc} posterSrc={s.posterSrc} title={s.title} sizes="(min-width: 1024px) 65vw, 100vw" mode="featured" priority />
              : <SceneTile src={scene(indexFor(s.id))} cut="none" className="absolute inset-0" sizes="100vw" priority />}
            <TileChip className="absolute left-3 top-3 z-10">Preview</TileChip>
            <Link href="/streams" aria-label="Back to streams" className="ink-focus absolute right-3 top-3 z-10 flex h-11 w-11 items-center justify-center rounded-ink bg-ink/70 lg:hidden">
              <svg aria-hidden width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M15 6l-6 6 6 6" /></svg>
            </Link>
          </div>

          <div className="flex flex-col gap-4 px-5 py-5 lg:px-0">
            <h1 className="ink-display text-[32px] lg:text-[44px]">{title}</h1>
            <div className="flex items-center gap-3">
              <Image src={avatar(indexFor(s.streamer))} alt="" width={48} height={48} className="h-12 w-12 rounded-full object-cover" />
              <div className="min-w-0">
                <div className="font-bold">{handleOf(s.streamer)}</div>
                <div className="tabular text-[13px] text-muted">{s.game} · {s.city} · {s.followers} followers</div>
              </div>
            </div>
            {actions}
          </div>

          <div className="px-5 lg:hidden">
            <Tabs label="Stream panels" value={tab} onChange={setTab} tabs={[
              { value: 'chat', label: 'Chat', content: <Chat /> },
              { value: 'gifters', label: 'Top gifters', content: (
                <ol className="flex flex-col gap-2">{['queenpixel', 'lagoswolf', 'kemi_plays'].map((n, i) => (
                  <li key={n} className="tabular flex min-h-12 items-center gap-3 bg-graphite px-4"><span className="ink-display w-5 text-xl text-yellow">{i + 1}</span><span className="flex-1 font-bold">{n}</span><span className="text-xs text-faint">Sample</span></li>
                ))}</ol>
              ) },
              { value: 'about', label: 'About', content: <p className="text-[15px] leading-relaxed text-chalk-muted">{s.bio}</p> },
            ]} />
          </div>

          {more.length > 0 && (
            <Gutter as="section" className="py-10 lg:px-0">
              <h2 className="ink-display text-[28px]">More streams</h2>
              <div className="mt-4 grid grid-cols-2 gap-4 lg:grid-cols-4">{more.map((x, i) => <StreamTile key={x.id} s={x} index={i} size="sm" />)}</div>
            </Gutter>
          )}
        </div>

        <aside aria-label="Gifts and chat" className="hidden flex-col gap-5 lg:flex">
          <section aria-labelledby="gift-h" className="border border-line bg-graphite p-5">
            <h2 id="gift-h" className="text-xs font-bold uppercase tracking-[0.14em]">Send a gift</h2>
            <GiftPicker className="mt-4" />
          </section>
          <section aria-labelledby="chat-h" className="border border-line bg-graphite p-5">
            <h2 id="chat-h" className="mb-4 text-xs font-bold uppercase tracking-[0.14em]">Stream chat</h2>
            <Chat />
          </section>
        </aside>
      </div>
      <GiftSheet open={giftOpen} onClose={() => setGiftOpen(false)} />
    </>
  )
}
