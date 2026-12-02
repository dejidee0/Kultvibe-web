'use client'

import { useEffect, useRef, useState } from 'react'
import BottomSheet from '@/components/ui/BottomSheet'
import SlideToConfirm from '@/components/ui/SlideToConfirm'
import Tabs from '@/components/ui/Tabs'
import { toast } from '@/components/ui/Toast'
import { gifts, compactCredits } from '@/lib/media'
import { cn } from '@/lib/cn'
import { GiftGlyph } from './Kit'

// Reference: L6GiftCombo (drag sheet, hold to combo) and D5SendGift. Gifting is not live:
// confirming explains that and charges nothing. Creator share uses the Starter rate
// (0.50 naira per credit x 70%), the most a creator earns per SRS decision D1.

export const creatorShare = (credits: number) => Math.round(credits * 0.5 * 0.7)

export function GiftPicker({ onSent, className }: { onSent?: () => void; className?: string }) {
  const [selected, setSelected] = useState<string>(gifts[2].name)
  const [count, setCount] = useState(1)
  const timer = useRef<ReturnType<typeof setInterval> | null>(null)
  const gift = gifts.find(g => g.name === selected) ?? gifts[0]
  const total = gift.credits * count

  const stopHold = () => { if (timer.current) clearInterval(timer.current); timer.current = null }
  useEffect(() => stopHold, [])

  const startHold = (name: string) => {
    if (name !== selected) { setSelected(name); setCount(1) }
    stopHold()
    // Holding a gift keeps adding to the combo; release to stop.
    timer.current = setInterval(() => setCount(c => Math.min(99, c + 1)), 350)
  }

  return (
    <div className={cn('flex flex-col gap-3', className)}>
      <div className="grid grid-cols-4 gap-2">
        {gifts.map(g => {
          const active = g.name === selected
          return (
            <button key={g.name} type="button" aria-pressed={active} aria-label={`${g.name}, ${g.credits.toLocaleString('en-NG')} credits`}
              onClick={() => { if (!active) { setSelected(g.name); setCount(1) } }}
              onPointerDown={() => startHold(g.name)} onPointerUp={stopHold} onPointerLeave={stopHold} onPointerCancel={stopHold}
              className={cn('ink-focus relative flex min-h-[84px] touch-none select-none flex-col items-center justify-center gap-1 border-2 bg-ink px-0.5 pb-2 pt-2.5', active ? 'border-yellow' : 'border-line')}>
              <GiftGlyph name={g.name} accent={g.accent} size={32} />
              <span className="text-[11px] font-semibold">{g.name}</span>
              <span className="tabular text-[10px] text-muted">{compactCredits(g.credits)}</span>
              {active && count > 1 && <span className="tabular absolute -right-1 -top-1 rounded-ink bg-yellow px-1.5 text-[11px] font-extrabold text-ink">×{count}</span>}
            </button>
          )
        })}
      </div>
      <p className="text-xs text-muted"><b className="text-chalk">Hold to combo.</b> Keep holding a gift to send it again and again. Release to stop.</p>
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-1" role="group" aria-label="Combo count">
          <button type="button" onClick={() => setCount(c => Math.max(1, c - 1))} aria-label="One less" className="ink-focus flex h-11 w-11 items-center justify-center rounded-ink border border-line text-lg">−</button>
          <span className="tabular w-10 text-center font-bold" aria-live="polite">×{count}</span>
          <button type="button" onClick={() => setCount(c => Math.min(99, c + 1))} aria-label="One more" className="ink-focus flex h-11 w-11 items-center justify-center rounded-ink border border-line text-lg">+</button>
        </div>
        <div className="tabular text-right text-[13px] text-muted">
          <div><b className="text-chalk">{count} × {gift.name}</b> = {total.toLocaleString('en-NG')} VC</div>
          <div>Creator receives up to <b className="text-money">₦{creatorShare(total).toLocaleString('en-NG')}</b></div>
        </div>
      </div>
      <SlideToConfirm key={`${gift.name}-${count}`} label={`Slide to send ${count > 1 ? `${count} × ` : ''}${gift.name}`}
        onConfirm={() => { toast({ title: 'Gifting opens at launch', description: 'This is a preview. No credits were spent.', variant: 'info' }); onSent?.() }} />
    </div>
  )
}

export default function GiftSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [tab, setTab] = useState('gifts')
  return (
    <BottomSheet open={open} onClose={onClose} title="Send a gift">
      <Tabs label="Gift options" value={tab} onChange={setTab} tabs={[
        { value: 'gifts', label: 'Gifts', content: <GiftPicker onSent={onClose} /> },
        { value: 'battle', label: 'Battle', content: <p className="text-sm text-chalk-muted">Gift battles: two streamers, 60 seconds, the bigger gift total wins. Opens with live streaming.</p> },
        { value: 'subscribe', label: 'Subscribe', content: <p className="text-sm text-chalk-muted">Monthly subscriptions support a creator directly. Opens with live streaming.</p> },
      ]} />
    </BottomSheet>
  )
}
