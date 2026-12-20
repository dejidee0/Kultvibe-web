'use client'

import { useState } from 'react'
import type { ReactNode } from 'react'
import Avatar from '@/components/ui/Avatar'
import BottomSheet from '@/components/ui/BottomSheet'
import Button from '@/components/ui/Button'
import Card from '@/components/ui/Card'
import { Chip, FilterChips } from '@/components/ui/Chip'
import Input from '@/components/ui/Input'
import OtpInput from '@/components/ui/OtpInput'
import PreviewBadge from '@/components/ui/PreviewBadge'
import Select from '@/components/ui/Select'
import SlideToConfirm from '@/components/ui/SlideToConfirm'
import SnapCarousel from '@/components/ui/SnapCarousel'
import { EmptyState, ErrorState, Skeleton } from '@/components/ui/States'
import SwipeRow from '@/components/ui/SwipeRow'
import Tabs from '@/components/ui/Tabs'
import { Toast, Toaster, toast } from '@/components/ui/Toast'
import VerticalSnapFeed from '@/components/ui/VerticalSnapFeed'
import { inkColors } from '@/lib/design/tokens'

// All names, amounts and images below are sample content for the showcase.

const games = [
  { value: 'all', label: 'All' },
  { value: 'cs2', label: 'CS2' },
  { value: 'fc26', label: 'FC 26' },
  { value: 'pubg', label: 'PUBG Mobile' },
  { value: 'codm', label: 'CODM' },
  { value: 'ff', label: 'Free Fire' },
]

const feed = [
  { id: 'a', poster: '/posters/featured-stream.webp', video: '/videos/featured-stream-480.mp4', title: 'CS2 Qualifier round 3', who: 'shadow_ng' },
  { id: 'b', poster: '/posters/stream-eafc.webp', video: '/videos/stream-eafc-480.mp4', title: 'FC 26 Lagos Cup', who: 'queenpixel' },
  { id: 'c', poster: '/posters/stream-pubg.webp', video: '/videos/stream-pubg-480.mp4', title: 'PUBG Naija Royale', who: 'trapmaster' },
]

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-h`} className="flex flex-col gap-4 border-t border-line pt-8">
      <h2 id={`${id}-h`} className="ink-display text-[32px]">{title}</h2>
      {children}
    </section>
  )
}

function Label({ children }: { children: ReactNode }) {
  return <div className="ink-label text-muted">{children}</div>
}

export default function DesignSystemClient() {
  const [game, setGame] = useState('all')
  const [tab, setTab] = useState('overview')
  const [otp, setOtp] = useState('')
  const [sheet, setSheet] = useState(false)
  const [loading, setLoading] = useState(false)
  const [confirmed, setConfirmed] = useState(0)

  return (
    <div className="min-h-dvh bg-ink">
      <main className="mx-auto flex max-w-[1280px] flex-col gap-12 px-4 py-10 xs:px-5 md:px-10 desk:px-20">
        <header className="flex flex-col gap-3">
          <Label>Dev only · not served in production</Label>
          <h1 className="ink-display text-[60px] md:text-[96px]">Design system</h1>
          <p className="max-w-2xl text-base leading-relaxed text-chalk-muted">
            Ink tokens and core components, rebuilt from the approved boards in <code className="text-yellow">docs/design</code>. Sample names and amounts are placeholders.
          </p>
        </header>

        <Section id="colour" title="Colour">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {Object.entries(inkColors).map(([name, hex]) => (
              <div key={name} className="overflow-hidden border border-line">
                <div className="h-16" style={{ background: hex }} />
                <div className="bg-graphite p-2.5">
                  <div className="text-[13px] font-semibold">{name}</div>
                  <div className="tabular text-xs text-muted">{hex}</div>
                </div>
              </div>
            ))}
          </div>
        </Section>

        <Section id="type" title="Type">
          <div className="grid gap-6 md:grid-cols-2">
            <div className="flex flex-col gap-3 bg-graphite p-6">
              <Label>Display · Barlow Condensed 800</Label>
              <div className="ink-display text-[72px] md:text-[104px]">Play.</div>
              <div className="ink-display text-[48px]">App heading</div>
              <div className="ink-display text-[26px]">Card title</div>
            </div>
            <div className="flex flex-col gap-3 bg-graphite p-6">
              <Label>Body · Inter</Label>
              <p className="text-lg leading-normal">Enter tournaments, go live, get gifted by your fans and land brand deals.</p>
              <p className="text-[15px] leading-relaxed text-chalk-muted">Body text at 15–16px with a 1.55 line height.</p>
              <div className="tabular flex flex-wrap gap-5 text-xl font-bold">
                <span>₦12,500,000</span><span className="text-money">+₦175,000</span><span>2,148 ELO</span>
              </div>
            </div>
          </div>
        </Section>

        <Section id="buttons" title="Buttons">
          <div className="flex flex-wrap items-center gap-3">
            <Button>Enter tournament</Button>
            <Button variant="secondary">Watch live</Button>
            <Button variant="ghost">Cancel</Button>
            <Button variant="danger">Leave and refund</Button>
            <Button variant="money">Withdraw</Button>
            <Button disabled>Disabled</Button>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Button size={40}>Size 40</Button>
            <Button size={48}>Size 48</Button>
            <Button size={56}>Size 56</Button>
            <Button loading={loading} onClick={() => { setLoading(true); setTimeout(() => setLoading(false), 1500) }}>
              {loading ? 'Saving' : 'Click to load'}
            </Button>
          </div>
        </Section>

        <Section id="slide" title="Slide to confirm">
          <div className="max-w-md">
            <SlideToConfirm label="Slide to withdraw ₦300,000" onConfirm={() => { setConfirmed(c => c + 1); toast({ title: 'Withdrawal requested', description: '₦300,000 on its way · sample', variant: 'money' }) }} key={confirmed} />
          </div>
          <p className="text-sm text-muted">Slide fully to confirm. Keyboard: focus and hold Enter. Reduced motion: a plain confirm button.</p>
        </Section>

        <Section id="chips" title="Chips">
          <div className="flex flex-wrap gap-2">
            <Chip tone="live" pulse>Live</Chip><Chip>CS2</Chip><Chip tone="money">Paid</Chip><Chip tone="error">Disputed</Chip><Chip tone="brand">Open</Chip>
            <PreviewBadge uppercase tone="ink" /><PreviewBadge />
          </div>
          <FilterChips label="Filter by game" options={games} value={game} onChange={setGame} />
        </Section>

        <Section id="cards" title="Cards">
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            <Card title="CS2 Qualifier round 3" subtitle={<><b className="text-chalk">shadow_ng</b> · Lion</>} image="/posters/featured-stream.webp" live viewers={1284} preview />
            <Card title="FC 26 Lagos Cup" subtitle="queenpixel · Savanna" image="/posters/stream-eafc.webp" live viewers={642} preview />
            <Card title="Beat Battle" subtitle="Starts 8 Dec" image="/posters/stream-beatbattle.webp" preview overlay={<span className="tabular text-sm font-semibold">Prize ₦2.5M</span>} />
          </div>
        </Section>

        <Section id="forms" title="Forms">
          <div className="grid max-w-3xl gap-6 md:grid-cols-2">
            <Input label="Gamer handle" placeholder="shadow_ng" />
            <Input label="Email" type="email" defaultValue="not-an-email" error="Enter a valid email address." />
            <Select label="Main game" placeholder="Choose a game" options={games.slice(1)} />
            <OtpInput value={otp} onChange={setOtp} />
          </div>
        </Section>

        <Section id="avatars" title="Avatars">
          <div className="flex flex-wrap items-center gap-4">
            <Avatar name="shadow_ng" src="/samples/avatar-1.jpg" size={96} live />
            <Avatar name="queenpixel" src="/samples/avatar-2.jpg" size={64} />
            <Avatar name="shadow_ng" size={64} live />
            <Avatar name="Queen Pixel" size={48} />
            <Avatar name="trapmaster" size={40} />
            <Avatar name="codemonk" size={32} />
          </div>
        </Section>

        <Section id="tabs" title="Tabs">
          <div className="max-w-xl">
            <Tabs
              label="Profile sections"
              value={tab}
              onChange={setTab}
              tabs={[
                { value: 'overview', label: 'Overview', content: <p className="text-chalk-muted">Stats and recent matches. Swipe the panel on mobile.</p> },
                { value: 'matches', label: 'Matches', content: <p className="text-chalk-muted">Match history goes here.</p> },
                { value: 'clips', label: 'Clips', content: <p className="text-chalk-muted">Clips go here.</p> },
              ]}
            />
          </div>
        </Section>

        <Section id="carousel" title="Snap carousel">
          <div className="max-w-md">
            <SnapCarousel label="Wallet cards">
              <div className="flex h-40 flex-col justify-between bg-graphite p-5"><Label>Wallet</Label><div className="ink-display tabular text-[44px]">₦485,000</div></div>
              <div className="flex h-40 flex-col justify-between bg-graphite p-5"><Label>Credits</Label><div className="ink-display tabular text-[44px]">124,000 VC</div></div>
              <div className="flex h-40 flex-col justify-between bg-graphite p-5"><Label>Pending</Label><div className="ink-display tabular text-[44px]">₦50,000</div></div>
            </SnapCarousel>
          </div>
        </Section>

        <Section id="feed" title="Vertical snap feed">
          <div className="max-w-[390px] border border-line">
            <VerticalSnapFeed
              label="Live feed sample"
              height="560px"
              items={feed.map(f => ({
                id: f.id,
                poster: f.poster,
                video: f.video,
                content: (
                  <div className="flex flex-col gap-1.5">
                    <div className="flex gap-2"><Chip tone="live" pulse>Live</Chip><PreviewBadge uppercase tone="ink" /></div>
                    <div className="ink-display text-[30px]">{f.title}</div>
                    <div className="text-[13px] text-chalk-muted">{f.who}</div>
                  </div>
                ),
              }))}
            />
          </div>
        </Section>

        <Section id="swipe" title="Swipe row">
          <div className="max-w-md border-t border-line">
            {['Match starts in 15 minutes', 'queenpixel went live', 'Prize paid out'].map(text => (
              <SwipeRow key={text} actions={[{ label: 'Read', onAction: () => toast({ title: 'Marked as read', variant: 'info' }) }, { label: 'Archive', tone: 'danger', onAction: () => toast({ title: 'Archived', variant: 'info' }) }]}>
                <div className="text-sm font-bold">{text}</div>
                <div className="text-xs text-muted">Sample notification</div>
              </SwipeRow>
            ))}
          </div>
        </Section>

        <Section id="sheet" title="Bottom sheet">
          <div><Button variant="secondary" onClick={() => setSheet(true)}>Open gift sheet</Button></div>
          <BottomSheet open={sheet} onClose={() => setSheet(false)} title="Send a gift">
            <div className="grid grid-cols-4 gap-2">
              {['Drum Drop', 'Jollof Flame', 'Naija Lion', 'Afro Crown'].map(g => (
                <button key={g} type="button" className="ink-focus flex min-h-[84px] flex-col items-center justify-center gap-1 border-2 border-line bg-ink text-[11px] font-semibold">{g}</button>
              ))}
            </div>
          </BottomSheet>
        </Section>

        <Section id="toasts" title="Toasts">
          <div className="flex flex-col gap-3">
            <Toast variant="money" title="Prize received" description="₦175,000 added to your wallet" />
            <Toast variant="success" title="Check-in closes in 5 min" description="CODM Campus Clash" />
            <Toast variant="error" title="Payment failed" description="Your bank declined it. Try another card." />
            <Toast variant="info" title="Clip saved" description="Ready in your Videos tab" />
          </div>
          <div><Button variant="secondary" onClick={() => toast({ title: 'Clip saved', description: 'Ready in your Videos tab', variant: 'info' })}>Show a toast</Button></div>
        </Section>

        <Section id="states" title="Loading, empty and error">
          <div className="grid gap-4 md:grid-cols-3">
            <div className="flex flex-col gap-3 border border-line bg-graphite p-5">
              <Skeleton className="aspect-video w-full" />
              <Skeleton className="h-6 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
            </div>
            <EmptyState title="No tournaments yet" body="Join one to see your matches and bracket here." action={{ label: 'Find a tournament', href: '/compete' }} />
            <ErrorState body="We couldn't load this page. Check your connection and try again." action={{ label: 'Try again', onClick: () => toast({ title: 'Retrying', variant: 'info' }) }} />
          </div>
        </Section>
      </main>
      <Toaster />
    </div>
  )
}
