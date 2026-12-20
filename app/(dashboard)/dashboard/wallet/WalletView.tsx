'use client'

import Image from 'next/image'
import SlideToConfirm from '@/components/ui/SlideToConfirm'
import SnapCarousel from '@/components/ui/SnapCarousel'
import { toast } from '@/components/ui/Toast'
import { DashTitle, Panel, PreviewLine } from '@/components/dashboard/DashKit'
import { EmptyState } from '@/components/ui/States'
import { naira, sampleTransactions, sampleWallet, sampleWithdrawal } from '@/lib/dashboardSample'
import { showSamples } from '@/lib/figures'
import { cn } from '@/lib/cn'

// Reference: C10Wallet and L3WalletSwipe (swipe cards + slide to withdraw).
// Withdrawals are not live: confirming explains that and moves no money.

const w = sampleWallet

function BalanceCard({ label, value, note, tone }: { label: string; value: string; note: string; tone: 'money' | 'yellow' | 'ice' }) {
  const rule = { money: 'border-t-money', yellow: 'border-t-yellow', ice: 'border-t-ice' }[tone]
  return (
    <div className={cn('relative flex h-44 flex-col justify-between overflow-hidden border border-t-4 border-line bg-graphite p-5', rule)}>
      <div className="text-xs font-bold uppercase tracking-[0.14em] text-muted">{label}</div>
      <div>
        <div className="ink-display tabular text-[48px] leading-none">{value}</div>
        <div className="tabular mt-1 text-sm text-chalk-muted">{note}</div>
      </div>
      <Image src="/brand/k-mark.png" alt="" width={42} height={33} className="absolute bottom-4 right-4 opacity-20" />
    </div>
  )
}

const soon = (title: string) => () => toast({ title, description: 'Wallets open at launch. Nothing was charged.', variant: 'info' })

export default function WalletView() {
  // Production never shows sample balances (Prompt 6, G): only the explanation.
  if (!showSamples) {
    return (
      <div className="mx-auto max-w-[760px]">
        <DashTitle back="/dashboard">Wallet</DashTitle>
        <EmptyState title="Wallets open at launch" body="Prizes, gifts and withdrawals land here once the wallet opens. Nothing is charged before then." />
      </div>
    )
  }
  const cards = [
    <BalanceCard key="n" label="Available · naira" value={naira(w.available)} note={`+${naira(w.weekIn)} this week`} tone="money" />,
    <BalanceCard key="c" label="Credits" value={`${w.credits.toLocaleString('en-NG')} VC`} note="For gifts and entries" tone="yellow" />,
    <BalanceCard key="p" label="Pending" value={naira(w.pending)} note="Clears in 24h" tone="ice" />,
  ]

  return (
    <div className="mx-auto max-w-[1000px]">
      <DashTitle back="/dashboard">Wallet</DashTitle>

      <div className="lg:hidden"><SnapCarousel label="Balances">{cards}</SnapCarousel></div>
      <div className="hidden gap-4 lg:grid lg:grid-cols-3">{cards}</div>

      <div className="mt-5 grid grid-cols-4 gap-2" role="group" aria-label="Wallet actions">
        {['Add', 'Buy VC', 'Send', 'History'].map(a => (
          <button key={a} type="button" onClick={a === 'History' ? () => document.getElementById('history')?.scrollIntoView({ behavior: 'smooth' }) : soon(`${a} opens at launch`)}
            className="ink-focus flex min-h-[64px] flex-col items-center justify-center gap-1 border border-line bg-graphite text-xs font-bold uppercase">
            {a}
          </button>
        ))}
      </div>

      <Panel title="History" className="mt-5" action={<span className="text-xs text-faint">Sample</span>}>
        <ul id="history" className="tabular flex flex-col">
          {sampleTransactions.map(t => (
            <li key={t.id} className="flex min-h-[52px] items-center justify-between gap-3 border-b border-line last:border-b-0">
              <div className="min-w-0"><div className="truncate text-sm font-bold">{t.label}</div><div className="text-xs text-muted">{t.date}</div></div>
              <div className={cn('flex-none text-sm font-bold', t.amount > 0 ? 'text-money' : 'text-chalk')}>{t.amount > 0 ? '+' : ''}{naira(t.amount)}</div>
            </li>
          ))}
        </ul>
      </Panel>

      <div className="mt-6">
        <SlideToConfirm label={`Slide to withdraw ${naira(sampleWithdrawal)}`} onConfirm={soon('Withdrawals open at launch')} />
        <p className="mt-2 text-xs text-muted">Money only moves with slide-to-confirm or your PIN. First withdrawal needs a one-time identity check.</p>
      </div>
      <PreviewLine />
    </div>
  )
}
