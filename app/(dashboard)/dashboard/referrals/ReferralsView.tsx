'use client'

import Link from 'next/link'
import { ErrorState, Skeleton } from '@/components/ui/States'
import { AccountGate, DashTitle, Panel } from '@/components/dashboard/DashKit'
import ShareLink from '@/components/site/ShareLink'
import { formatDate } from '@/components/site/Player'
import { useMyReferrals } from '@/lib/api/queries'
import { brand } from '@/lib/brand'

// Referrals: your link, who joined with it, and where you stand on the recruiters board.

function Referrals() {
  const { data, isLoading, isError, refetch } = useMyReferrals()
  if (isLoading) return <div className="mx-auto max-w-[760px]"><Skeleton className="h-48" label="Loading referrals" /></div>
  if (isError || !data) return <div className="mx-auto max-w-[760px]"><ErrorState body="We could not load your referrals." action={{ label: 'Try again', onClick: () => void refetch() }} /></div>
  return (
    <div className="mx-auto max-w-[760px]">
      <DashTitle back="/dashboard">Referrals</DashTitle>
      <Panel title={brand.referral.title}>
        <p className="mb-4 text-sm text-chalk-muted">{brand.referral.body}</p>
        {data.code ? <ShareLink code={data.code} /> : <p className="text-sm text-muted">Your link appears once your email is verified.</p>}
      </Panel>
      <div className="tabular mt-4 grid grid-cols-2 gap-4">
        <Panel title="Signed up"><div className="ink-display text-[40px] leading-none">{data.signups}</div></Panel>
        <Panel title="Verified"><div className="ink-display text-[40px] leading-none">{data.converted}</div></Panel>
      </div>
      <Panel title="Recent" className="mt-4" action={<Link href="/leaderboards" className="ink-focus flex min-h-touch items-center text-xs font-bold uppercase text-yellow">Recruiters board</Link>}>
        {data.recent.length === 0 ? <p className="text-sm text-chalk-muted">Nobody has joined with your link yet.</p> : (
          <ul className="flex flex-col">
            {data.recent.map((r, i) => (
              <li key={`${r.handle}-${i}`} className="flex min-h-12 items-center justify-between gap-3 border-b border-line last:border-b-0 text-sm">
                <span className="truncate font-semibold">{r.handle ?? 'New player'}</span>
                <span className="flex-none text-xs text-muted">{r.converted ? 'Verified' : 'Pending'} · {formatDate(r.joinedAt)}</span>
              </li>
            ))}
          </ul>
        )}
      </Panel>
      <p className="mt-4 text-xs text-faint">{brand.referral.rewardNote}{data.rewardStatus ? ` Status: ${data.rewardStatus}.` : ''}</p>
    </div>
  )
}

export default function ReferralsView() {
  return <AccountGate title="Referrals"><Referrals /></AccountGate>
}
