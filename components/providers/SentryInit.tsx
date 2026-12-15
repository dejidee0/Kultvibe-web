'use client'

import { useEffect } from 'react'
import { initSentry } from '@/lib/monitoring/sentry'

/** Starts browser error reporting once, only when NEXT_PUBLIC_SENTRY_DSN is set (F1). */
export default function SentryInit() {
  useEffect(() => { void initSentry() }, [])
  return null
}
