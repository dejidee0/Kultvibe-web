'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import ChannelPanel from './ChannelPanel';

// Desktop live-channels column. Main navigation lives in PublicHeader.
export default function Sidebar() {
  const pathname = usePathname();
  if (pathname === '/community') return null;

  return (
    <aside className="hidden h-full flex-shrink-0 lg:flex">
      <ChannelPanel />
    </aside>
  );
}
