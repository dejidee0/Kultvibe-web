import type { Metadata } from 'next'
import { Suspense } from 'react'
import { brand } from '@/lib/brand'
import { AccountsGate } from '@/components/auth/AuthFrame'
import ResetPasswordForm from './ResetPasswordForm'

export const metadata: Metadata = { title: `New password | ${brand.name}`, robots: { index: false } }

export default function ResetPasswordPage() {
  return (
    <AccountsGate>
      <Suspense>
        <ResetPasswordForm />
      </Suspense>
    </AccountsGate>
  )
}
