import type { ReactNode } from 'react'
import { LazyAuthModal as AuthModal } from '@/components/ui/LazyOverlays'
import { LazyToaster as Toaster } from '@/components/ui/LazyOverlays'

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <>
      {children}
      <AuthModal />
      <Toaster />
    </>
  )
}
