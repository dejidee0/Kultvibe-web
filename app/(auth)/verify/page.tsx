import type { Metadata } from 'next'
import { Suspense } from 'react'
import { brand } from '@/lib/brand'
import { AccountsGate } from '@/components/auth/AuthFrame'
import VerifyForm from './VerifyForm'

export const metadata: Metadata = { title: `Verify email | ${brand.name}`, robots: { index: false } }

export default function VerifyPage() {
  return (
    <AccountsGate>
      <Suspense>
        <VerifyForm />
      </Suspense>
    </AccountsGate>
  )
}
