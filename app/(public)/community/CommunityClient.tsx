'use client'

import Image from 'next/image'
import { toast } from '@/components/ui/Toast'
import { Gutter, SceneTile, TileChip } from '@/components/site/Kit'
import { avatar, indexFor, scene } from '@/lib/media'

// Reference: CommunityMobile / CommunityDesktop. Sample posts and groups; posting,
// liking and joining open with accounts (no invented like or member counts).

const posts = [
  { who: 'shadow_ng', when: '2h ago', kind: 'Clip', text: 'Clutch 1v4 on Mirage in the qualifiers. Round of 16 tomorrow at 6pm.', image: 0 },
  { who: 'lagos_esports', when: '5h ago', kind: 'Announcement', text: 'FC 26 Lagos Cup registration closes Sunday. 16 slots left.', image: 1 },
  { who: 'kemi_plays', when: '1d ago', kind: 'Looking for team', text: 'Need a fifth for CODM Campus Clash. UNILAG students only, Lion rank or above.', image: 3 },
]

const groups = ['Lagos CS2', 'FC 26 Naija', 'Campus Esports', 'Creators Lounge']

const soon = (what: string) => () => toast({ title: `${what} opens with accounts`, description: 'Join the waitlist to be first in.', variant: 'info' })

export default function CommunityClient() {
  return (
    <Gutter className="pb-16 pt-10 lg:pb-[88px] lg:pt-16">
      <h1 className="ink-display text-[52px] xs:text-[60px] lg:text-[96px]">Community</h1>

      <nav aria-label="Groups" className="no-scrollbar -mx-5 mt-4 flex gap-2 overflow-x-auto px-5 lg:hidden">
        {groups.map(g => <button key={g} type="button" onClick={soon('Groups')} className="ink-focus min-h-touch flex-none rounded-ink border border-line px-3.5 text-[13px] font-semibold">{g}</button>)}
      </nav>

      <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_340px] lg:gap-12">
        <div className="flex min-w-0 flex-col gap-4">
          <form onSubmit={e => { e.preventDefault(); soon('Posting')() }} className="flex gap-3 border border-line bg-graphite p-4">
            <Image src={avatar(0)} alt="" width={44} height={44} className="h-11 w-11 flex-none rounded-full object-cover" />
            {/* min-w-0: an input has an intrinsic minimum width that pushed the page 2px wide at 320px. */}
            <label className="min-w-0 flex-1"><span className="sr-only">Post</span>
              <input placeholder="Share a clip, find a team, start a thread" className="min-h-11 w-full rounded-ink border border-line bg-ink px-3.5 text-base text-chalk placeholder:text-faint focus:border-yellow focus:outline-none" />
            </label>
            <button type="submit" className="ink-focus min-h-11 rounded-ink bg-yellow px-4 text-sm font-bold uppercase text-ink">Post</button>
          </form>

          {posts.map(p => (
            <article key={p.who} className="flex flex-col gap-3 border border-line bg-graphite p-4 lg:p-5">
              <header className="flex items-center gap-3">
                <Image src={avatar(indexFor(p.who))} alt="" width={40} height={40} className="h-10 w-10 rounded-full object-cover" />
                <div className="min-w-0 flex-1"><div className="font-bold">{p.who}</div><div className="text-xs text-muted">{p.when}</div></div>
                <TileChip tone="dark">{p.kind}</TileChip>
              </header>
              <p className="text-[15px] leading-relaxed">{p.text}</p>
              <SceneTile src={scene(p.image)} cut="none" className="h-[180px] lg:h-[260px]" sizes="(min-width: 1024px) 50vw, 100vw" />
              <footer className="flex items-center gap-2 text-sm">
                <button type="button" onClick={soon('Liking')} className="ink-focus min-h-touch px-2 font-semibold text-chalk-muted hover:text-chalk">Like</button>
                <button type="button" onClick={soon('Replies')} className="ink-focus min-h-touch px-2 font-semibold text-chalk-muted hover:text-chalk">Reply</button>
                <button type="button" onClick={soon('Sharing')} className="ink-focus min-h-touch px-2 font-semibold text-chalk-muted hover:text-chalk">Share</button>
                <span className="ml-auto text-xs text-faint">Sample post</span>
              </footer>
            </article>
          ))}
        </div>

        <aside aria-label="Groups and rules" className="hidden flex-col gap-5 lg:flex">
          <section aria-labelledby="groups-h" className="border border-line bg-graphite p-5">
            <h2 id="groups-h" className="text-xs font-bold uppercase tracking-[0.14em]">Groups</h2>
            <ul className="mt-3 flex flex-col">
              {groups.map(g => (
                <li key={g} className="flex min-h-14 items-center justify-between border-b border-line last:border-b-0">
                  <span className="font-bold">{g}</span>
                  <button type="button" onClick={soon('Groups')} className="ink-focus min-h-touch rounded-ink border border-line px-3 text-xs font-bold uppercase">Join</button>
                </li>
              ))}
            </ul>
          </section>
          <p className="text-sm leading-relaxed text-chalk-muted"><b className="text-chalk">House rules.</b> No hate, no scams, no cheats for sale. Report anything off and a moderator reviews it within a day.</p>
        </aside>
      </div>
    </Gutter>
  )
}
