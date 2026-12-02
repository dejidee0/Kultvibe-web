import type { Metadata } from 'next'
import { Suspense } from 'react'
import { brand } from '@/lib/brand'
import { AccountsGate } from '@/components/auth/AuthFrame'
import LoginForm from './LoginForm'

export const metadata: Metadata = { title: `Log in | ${brand.name}`, robots: { index: false } }

export default function LoginPage() {
  return (
    <AccountsGate>
      <Suspense>
        <LoginForm />
      </Suspense>
    </AccountsGate>
  )
}
