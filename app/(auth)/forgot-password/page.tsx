import type { Metadata } from 'next'
import { Suspense } from 'react'
import { brand } from '@/lib/brand'
import { AccountsGate } from '@/components/auth/AuthFrame'
import ForgotPasswordForm from './ForgotPasswordForm'

export const metadata: Metadata = { title: `Forgot password | ${brand.name}`, robots: { index: false } }

export default function ForgotPasswordPage() {
  return (
    <AccountsGate>
      <Suspense>
        <ForgotPasswordForm />
      </Suspense>
    </AccountsGate>
  )
}
