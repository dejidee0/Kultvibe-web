import type { Metadata } from 'next'
import { Suspense } from 'react'
import { brand } from '@/lib/brand'
import { AccountsGate } from '@/components/auth/AuthFrame'
import RegisterForm from './RegisterForm'

export const metadata: Metadata = { title: `Create your account | ${brand.name}`, robots: { index: false } }

export default function RegisterPage() {
  return (
    <AccountsGate>
      <Suspense>
        <RegisterForm />
      </Suspense>
    </AccountsGate>
  )
}
