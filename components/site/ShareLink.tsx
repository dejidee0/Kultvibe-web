'use client'

import { useState } from 'react'
import { brand } from '@/lib/brand'
import { referralLink, whatsappShareUrl } from '@/lib/referral'

/** Referral link with WhatsApp first (most Nigerian sharing happens there), then copy. */
export default function ShareLink({ code }: { code: string }) {
  const [copied, setCopied] = useState(false)
  const link = referralLink(code)
  async function copy() {
    try { await navigator.clipboard.writeText(link); setCopied(true); setTimeout(() => setCopied(false), 2500) } catch { setCopied(false) }
  }
  return (
    <div className="flex flex-col gap-2.5">
      <div className="flex min-h-12 items-center overflow-hidden rounded-ink border border-line bg-ink px-3.5">
        <span className="truncate font-mono text-sm text-chalk" aria-label="Your referral link">{link}</span>
      </div>
      <div className="flex flex-col gap-2 xs:flex-row">
        <a href={whatsappShareUrl(brand.referral.shareText, link)} target="_blank" rel="noopener noreferrer"
          className="ink-focus flex min-h-12 flex-1 items-center justify-center gap-2 rounded-ink bg-yellow px-4 text-sm font-bold uppercase text-ink">
          <svg aria-hidden width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 21l1.7-5A8.5 8.5 0 1112 20.5a8.4 8.4 0 01-4-1z" /><path d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1-1.5-2-1-1 .8a4 4 0 01-1.8-1.8l.8-1-1-2z" /></svg>
          {brand.referral.whatsapp}
        </a>
        <button type="button" onClick={() => void copy()} className="ink-focus min-h-12 flex-1 rounded-ink border border-line px-4 text-sm font-bold uppercase">
          <span role="status">{copied ? brand.referral.copied : brand.referral.copy}</span>
        </button>
      </div>
    </div>
  )
}
