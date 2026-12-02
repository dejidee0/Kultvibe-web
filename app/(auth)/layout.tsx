import type { ReactNode } from 'react'
import AuthModal from '@/components/ui/AuthModal'
import { Toaster } from '@/components/ui/Toast'

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <>
      {children}
      <AuthModal />
      <Toaster />
    </>
  )
}
