import PreviewNotice from '@/components/ui/PreviewNotice'
import React from 'react';
import DashboardShell from '@/components/layout/DashboardShell';
import { LazyAuthModal as AuthModal } from '@/components/ui/LazyOverlays'

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <DashboardShell notice={<PreviewNotice />}>{children}</DashboardShell>
      <AuthModal />
    </>
  );
}
