'use client'

import Link from 'next/link'
import { useState } from 'react'
import SlideToConfirm from '@/components/ui/SlideToConfirm'
import Tabs from '@/components/ui/Tabs'
import { toast } from '@/components/ui/Toast'
import { DashTitle, Panel, PreviewLine, useDisplayHandle } from '@/components/dashboard/DashKit'
import { RankEmblem, SceneTile, TileChip } from '@/components/site/Kit'
import { useMe, useSession } from '@/lib/auth/session'
import { accountsOpen } from '@/lib/auth/flags'
import { sampleAccount, sampleMyTournaments, sampleNextMatch } from '@/lib/dashboardSample'
import { rankTiers, scene, tierLabel } from '@/lib/media'
import { cn } from '@/lib/cn'

// Remaining dashboard pages (C2, C3, C4, C7, D1, E1 boards). Sample data, labelled Preview.

/** C2 My tournaments: Active / Upcoming / Past. */
export function MyTournaments() {
  const [tab, setTab] = useState('active')
  const list = (group: string) => {
    const rows = sampleMyTournaments.filter(t => t.group === group)
    return rows.length ? (
      <ul className="flex flex-col gap-3">
        {rows.map((t, i) => (
          <li key={t.id} className="border border-line bg-graphite">
            <SceneTile src={scene(i)} cut="none" className="h-24"><TileChip tone={group === 'active' ? 'brand' : 'money'} className="absolute left-3 top-3">{t.status}</TileChip></SceneTile>
            <div className="flex flex-col gap-2 p-4">
              <div className="ink-display text-2xl">{t.name}</div>
              <div className="text-sm text-chalk-muted">{t.detail}</div>
              <Link href={t.href} className="ink-focus mt-1 flex min-h-12 items-center justify-center rounded-ink bg-yellow text-sm font-bold uppercase tracking-[0.04em] text-ink">{t.action}</Link>
            </div>
          </li>
        ))}
      </ul>
    ) : <p className="text-chalk-muted">Nothing here yet.</p>
  }
  return (
    <div className="mx-auto max-w-[760px]">
      <DashTitle back="/dashboard">My tournaments</DashTitle>
      <Tabs label="Tournament status" value={tab} onChange={setTab} tabs={[
        { value: 'active', label: 'Active', content: list('active') },
        { value: 'upcoming', label: 'Upcoming', content: list('upcoming') },
        { value: 'past', label: 'Past', content: list('past') },
      ]} />
      <PreviewLine />
    </div>
  )
}

/** C3 Match room: report the map result with slide-to-confirm. */
export function MatchRoom() {
  const m = sampleNextMatch
  const [outcome, setOutcome] = useState<'won' | 'lost' | null>(null)
  const [score, setScore] = useState('')
  return (
    <div className="mx-auto max-w-[640px]">
      <DashTitle back="/dashboard/tournaments">Match room</DashTitle>
      <Panel>
        <div className="tabular grid grid-cols-[1fr_auto_1fr] items-center gap-3 text-center">
          <div><div className="font-bold">{m.you.name}</div><div className="text-xs text-muted">{m.you.elo.toLocaleString('en-NG')}</div></div>
          <div className="ink-display text-[44px]">1–0</div>
          <div><div className="font-bold">{m.them.name}</div><div className="text-xs text-muted">{m.them.elo.toLocaleString('en-NG')}</div></div>
        </div>
        <p className="mt-2 text-center text-sm text-chalk-muted">{m.tournament} · {m.round} · Map 2 of 3</p>
      </Panel>
      <section className="mt-5 flex flex-col gap-3" aria-labelledby="report-h">
        <h2 id="report-h" className="text-xs font-bold uppercase tracking-[0.14em] text-muted">Report map 2 result</h2>
        <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Result">
          {(['won', 'lost'] as const).map(o => (
            <button key={o} type="button" role="radio" aria-checked={outcome === o} onClick={() => setOutcome(o)}
              className={cn('ink-focus min-h-12 rounded-ink text-sm font-bold uppercase', outcome === o ? 'bg-chalk text-ink' : 'border border-line')}>I {o}</button>
          ))}
        </div>
        <label className="flex flex-col gap-1.5 text-[13px] font-semibold">Score
          <input value={score} onChange={e => setScore(e.target.value)} placeholder="16 – 11" inputMode="numeric" className="min-h-12 rounded-ink border-2 border-line bg-ink px-3.5 text-base text-chalk focus:border-yellow focus:outline-none" />
        </label>
        <button type="button" onClick={() => toast({ title: 'Evidence uploads open at launch', variant: 'info' })} className="ink-focus min-h-14 border border-dashed border-line-strong text-sm text-chalk-muted">Add screenshot of the final scoreboard</button>
        <SlideToConfirm label="Slide to submit result" disabled={!outcome} onConfirm={() => toast({ title: 'Results open at launch', description: 'This is a sample match. Nothing was submitted.', variant: 'info' })} />
        <button type="button" onClick={() => toast({ title: 'Disputes open at launch', variant: 'info' })} className="ink-focus min-h-touch w-fit text-sm font-bold text-yellow">Open a dispute</button>
        <p className="text-xs leading-normal text-muted">Both captains report. If results match, the next map unlocks. If not, a referee reviews the evidence.</p>
      </section>
      <PreviewLine />
    </div>
  )
}

/** C4 Rank: tier, progress, by game, ladder. */
export function RankView() {
  const a = sampleAccount
  const current = rankTiers.findIndex(t => t.key === a.tier)
  const floor = rankTiers[current].min
  const next = rankTiers[current + 1]?.min ?? floor
  return (
    <div className="mx-auto max-w-[760px]">
      <DashTitle back="/dashboard">Rank</DashTitle>
      <Panel>
        <div className="flex items-center gap-4">
          <RankEmblem tier={a.tier} size={64} />
          <div><div className="ink-display text-[40px]">{tierLabel(a.tier)}</div><div className="tabular text-sm text-muted">{a.elo.toLocaleString('en-NG')} ELO · #{a.nationalRank} in Nigeria</div></div>
        </div>
        <div className="tabular mt-4 flex justify-between text-xs text-muted"><span>{floor.toLocaleString('en-NG')}</span><span>{a.eloToNext} to {a.nextTier}</span><span>{next.toLocaleString('en-NG')}</span></div>
        <div className="mt-1 h-2 bg-line"><div className="h-full bg-yellow" style={{ width: `${((a.elo - floor) / (next - floor)) * 100}%` }} /></div>
      </Panel>
      <Panel title="By game" className="mt-4">
        <ul className="tabular flex flex-col">
          {[['CS2', '42 matches · 58% wins', 1452], ['FC 26', '17 matches · 47% wins', 1288]].map(([g, d, e]) => (
            <li key={g as string} className="flex min-h-14 items-center justify-between border-b border-line last:border-b-0"><div><div className="font-bold">{g}</div><div className="text-xs text-muted">{d}</div></div><div className="font-bold">{(e as number).toLocaleString('en-NG')}</div></li>
          ))}
        </ul>
      </Panel>
      <Panel title="Ladder" className="mt-4">
        <ol className="flex flex-col-reverse gap-1">
          {rankTiers.map((t, i) => (
            <li key={t.key} className={cn('flex min-h-12 items-center gap-3 px-2', i === current && 'border border-yellow bg-yellow-tint')}>
              <RankEmblem tier={t.key} size={24} /><span className="flex-1 font-semibold">{t.label}</span>
              <span className="tabular text-xs text-muted">{t.min.toLocaleString('en-NG')}{i === rankTiers.length - 1 ? '+' : ''}</span>
              {i === current && <span className="text-[11px] font-bold text-yellow">YOU</span>}
            </li>
          ))}
        </ol>
      </Panel>
      <PreviewLine />
    </div>
  )
}

/** C7 Settings: real account details and sign out when signed in. */
export function SettingsView() {
  const { status, signOut } = useSession()
  const { data: me } = useMe()
  const [tab, setTab] = useState('profile')
  const handle = useDisplayHandle()
  const signedIn = status === 'signed-in'
  const row = (label: string, value: React.ReactNode, action?: React.ReactNode) => (
    <li className="flex min-h-14 items-center justify-between gap-3 border-b border-line last:border-b-0">
      <div className="min-w-0"><div className="text-sm font-bold">{label}</div><div className="truncate text-xs text-muted">{value}</div></div>{action}
    </li>
  )
  return (
    <div className="mx-auto max-w-[760px]">
      <DashTitle back="/dashboard">Settings</DashTitle>
      <Tabs label="Settings" value={tab} onChange={setTab} tabs={[
        { value: 'profile', label: 'Profile', content: (
          <ul>{row('Handle', handle)}{row('Account type', me?.userType ?? 'Gamer')}{row('City', me?.city ?? 'Lagos')}{row('Games', me?.games?.join(', ') || 'CS2, FC 26')}</ul>
        ) },
        { value: 'security', label: 'Security', content: (
          <ul>
            {row('Email', <>{me?.email ?? 'codemonk@gmail.com'} {me?.emailVerified !== false && <span className="text-money">· Verified</span>}</>)}
            {row('Password', 'Change it with a reset code', <Link href="/forgot-password" className="ink-focus min-h-touch flex items-center text-sm font-bold text-yellow">Change</Link>)}
            {row('Linked accounts', 'Google and Discord sign-in open soon')}
          </ul>
        ) },
        { value: 'notifications', label: 'Notifications', content: <p className="text-chalk-muted">Choose email and push alerts for matches, payouts and go-live. Opens with notifications.</p> },
      ]} />
      <div className="mt-6 flex flex-col gap-2">
        {signedIn
          ? <button type="button" onClick={() => void signOut().then(() => { window.location.href = '/login' })} className="ink-focus min-h-12 rounded-ink border-2 border-chalk text-sm font-bold uppercase">Sign out</button>
          : <p className="text-xs text-faint">{accountsOpen() ? 'Sign in to manage your account.' : 'Preview: sample account. Settings open with accounts.'}</p>}
      </div>
    </div>
  )
}

/** D1 Go live: OBS status, stream info, key (sample). */
export function GoLiveView() {
  return (
    <div className="mx-auto max-w-[1000px]">
      <DashTitle back="/dashboard" aside={<button type="button" disabled className="min-h-12 cursor-not-allowed rounded-ink bg-line px-5 text-sm font-bold uppercase text-faint">Start stream</button>}>Go live</DashTitle>
      <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
        <div className="flex flex-col gap-4">
          <SceneTile src={scene(8)} cut="none" className="aspect-video" sizes="(min-width: 1024px) 55vw, 100vw"><TileChip tone="dark" className="absolute left-3 top-3">Not live yet</TileChip></SceneTile>
          <Panel title="Stream info">
            <div className="flex flex-col gap-3">
              {[['Title', 'CS2 Qualifier round 3, gift battle on'], ['Game', 'CS2'], ['Linked tournament', 'CS2 Africa Qualifiers']].map(([l, v]) => (
                <label key={l} className="flex flex-col gap-1.5 text-[13px] font-semibold">{l}<input defaultValue={v} className="min-h-12 rounded-ink border-2 border-line bg-ink px-3.5 text-base text-chalk focus:border-yellow focus:outline-none" /></label>
              ))}
            </div>
          </Panel>
        </div>
        <Panel title="Connect OBS">
          <dl className="flex flex-col gap-3 text-sm">
            <div><dt className="text-xs text-muted">Server URL</dt><dd className="mt-1 rounded-ink border border-line bg-ink px-3 py-2.5 font-mono text-xs">Issued when live streaming opens</dd></div>
            <div><dt className="text-xs text-muted">Stream key</dt><dd className="mt-1 rounded-ink border border-line bg-ink px-3 py-2.5 font-mono text-xs">••••••••••••••••</dd></div>
          </dl>
          <p className="mt-3 text-xs text-muted">Never share your key. Anyone with it can stream to your channel.</p>
        </Panel>
      </div>
      <PreviewLine>Preview: live streaming opens in a later phase. No key has been issued.</PreviewLine>
    </div>
  )
}

/** E1 Creator hub: brand deal eligibility. */
export function CreatorHubView() {
  const bars = [['Followers', 24100, 500], ['Streams', 34, 10], ['Days on KultVibe', 41, 30]] as const
  return (
    <div className="mx-auto max-w-[760px]">
      <DashTitle back="/dashboard">Creator hub</DashTitle>
      <Panel title="Brand deal eligibility">
        <ul className="flex flex-col gap-4">
          {bars.map(([label, have, need]) => (
            <li key={label}>
              <div className="tabular flex justify-between text-sm"><span className="font-semibold">{label}</span><span className="text-muted">{have.toLocaleString('en-NG')} / {need.toLocaleString('en-NG')}</span></div>
              <div className="mt-1.5 h-1.5 bg-line"><div className="h-full bg-money" style={{ width: `${Math.min(100, (have / need) * 100)}%` }} /></div>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-sm font-semibold text-money">Sample account qualifies for brand deals.</p>
      </Panel>
      <div className="mt-4 grid grid-cols-2 gap-4">
        <Panel title="Earned this month"><div className="ink-display tabular text-[36px]">₦142,800</div></Panel>
        <Panel title="Open deals"><div className="ink-display tabular text-[36px]">7</div></Panel>
      </div>
      <PreviewLine />
    </div>
  )
}
