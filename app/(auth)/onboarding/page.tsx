import type { Metadata } from 'next'
import { Suspense } from 'react'
import { brand } from '@/lib/brand'
import { AccountsGate } from '@/components/auth/AuthFrame'
import OnboardingForm from './OnboardingForm'

export const metadata: Metadata = { title: `Get started | ${brand.name}`, robots: { index: false } }

export default function OnboardingPage() {
  return (
    <AccountsGate>
      <Suspense>
        <OnboardingForm />
      </Suspense>
    </AccountsGate>
  )
}
