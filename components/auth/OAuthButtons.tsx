'use client'

import Image from 'next/image'
import { authApi } from '@/lib/api/client'
import { useOAuthProviders } from '@/lib/auth/session'
import { OrDivider } from './AuthFrame'

const labels: Record<string, string> = { google: 'Google', discord: 'Discord' }

/** Only providers the API reports as switched on are shown (none until client IDs are set). */
export default function OAuthButtons({ returnTo }: { returnTo: string }) {
  const { data } = useOAuthProviders()
  if (!data?.length) return null
  return (
    <>
      {data.map(p => (
        <a key={p} href={authApi.oauthStartUrl(p, returnTo)}
          className="ink-focus flex min-h-[52px] w-full items-center justify-center gap-2.5 rounded-ink border border-line bg-graphite text-[15px] font-semibold hover:border-line-strong">
          <Image src={`/icons/${p}.svg`} alt="" width={18} height={18} unoptimized />Continue with {labels[p] ?? p}
        </a>
      ))}
      <OrDivider />
    </>
  )
}
