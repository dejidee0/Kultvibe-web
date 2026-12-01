import PreviewNotice from '@/components/ui/PreviewNotice'
import React from 'react';
import Sidebar from '@/components/layout/Sidebar';
import PublicHeader from '@/components/layout/PublicHeader';
import PublicFooter from '@/components/layout/PublicFooter';
import AuthModal from '@/components/ui/AuthModal';
import MobileTabBar from '@/components/layout/MobileTabBar';

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <div className="flex h-dvh w-full flex-col overflow-hidden bg-kv-base">
        <PublicHeader />
        <div className="flex min-h-0 flex-1">
          <Sidebar />
          <main className="flex min-h-0 min-w-0 flex-1 flex-col overflow-y-auto pb-[calc(65px+env(safe-area-inset-bottom))] lg:pb-0">
            <PreviewNotice />
            <div className="min-h-0 min-w-0 flex-1">{children}</div>
            <PublicFooter />
          </main>
        </div>
      </div>
      <MobileTabBar />
      <AuthModal />
    </>
  );
}
