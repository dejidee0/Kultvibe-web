import React from 'react';
import PublicHeader from '@/components/layout/PublicHeader';
import PublicFooter from '@/components/layout/PublicFooter';
import AuthModal from '@/components/ui/AuthModal';
import MobileTabBar from '@/components/layout/MobileTabBar';
import { Toaster } from '@/components/ui/Toast';

// Full-width pages as on the boards: header, page, footer. The mobile tab bar stays for navigation.
export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <div className="flex min-h-dvh w-full flex-col bg-ink pb-[calc(65px+env(safe-area-inset-bottom))] lg:pb-0">
        <PublicHeader />
        <main id="main" className="min-w-0 flex-1">{children}</main>
        <PublicFooter />
      </div>
      <MobileTabBar />
      <AuthModal />
      <Toaster />
    </>
  );
}
