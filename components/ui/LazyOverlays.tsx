'use client'

import dynamic from 'next/dynamic'

// The waitlist modal and the toaster pull in the animation library. Loading them after the
// page is interactive keeps that JavaScript off the critical path for the first paint (LCP).
export const LazyAuthModal = dynamic(() => import('./AuthModal'), { ssr: false })
export const LazyToaster = dynamic(() => import('./Toast').then(m => m.Toaster), { ssr: false })
