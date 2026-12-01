import PreviewNotice from '@/components/ui/PreviewNotice'
import React from 'react';
import DashboardShell from '@/components/layout/DashboardShell';
import AuthModal from '@/components/ui/AuthModal';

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
