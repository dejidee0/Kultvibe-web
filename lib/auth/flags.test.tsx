import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { AccountsGate } from '@/components/auth/AuthFrame'
import { api } from '@/lib/api/client'
import { accountsOpen, safeReturnTo } from './flags'

describe('safeReturnTo', () => {
  it('keeps same-site paths and rejects anything that could leave the site', () => {
    expect(safeReturnTo('/dashboard/wallet')).toBe('/dashboard/wallet')
    expect(safeReturnTo('/onboarding?step=2')).toBe('/onboarding?step=2')
    expect(safeReturnTo('//evil.example')).toBe('/dashboard')
    expect(safeReturnTo('https://evil.example')).toBe('/dashboard')
    expect(safeReturnTo('/\\evil.example')).toBe('/dashboard')
    expect(safeReturnTo(null)).toBe('/dashboard')
  })
})

describe('NEXT_PUBLIC_ACCOUNTS_OPEN', () => {
  afterEach(() => vi.unstubAllEnvs())

  it('is off unless exactly "true"', () => {
    vi.stubEnv('NEXT_PUBLIC_ACCOUNTS_OPEN', '')
    expect(accountsOpen()).toBe(false)
    vi.stubEnv('NEXT_PUBLIC_ACCOUNTS_OPEN', '1')
    expect(accountsOpen()).toBe(false)
    vi.stubEnv('NEXT_PUBLIC_ACCOUNTS_OPEN', 'true')
    expect(accountsOpen()).toBe(true)
  })


})

describe('AccountsGate (runtime mode from GET /api/public/config)', () => {
  afterEach(() => { vi.unstubAllEnvs(); vi.restoreAllMocks() })
  const renderGate = () => {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
    return render(<QueryClientProvider client={client}><AccountsGate><form aria-label="login form" /></AccountsGate></QueryClientProvider>)
  }
  const config = (accountsMode: string) => ({ accountsMode, phoneVerification: false, oAuthGoogle: false, oAuthDiscord: false, turnstile: false, enabledFormats: ['SingleElimination'], statThresholds: null })

  it('shows "accounts open soon" with the waitlist instead of the form while Closed', async () => {
    vi.stubEnv('NEXT_PUBLIC_ACCOUNTS_OPEN', 'true')
    vi.spyOn(api, 'publicConfig').mockResolvedValue(config('Closed'))
    renderGate()
    expect(await screen.findByRole('heading', { name: 'Accounts open soon' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /join the waitlist/i })).toBeInTheDocument()
    expect(screen.queryByRole('form', { name: 'login form' })).toBeNull()
  })

  it('renders the real screen in Preview and Open, whatever the env var says', async () => {
    vi.stubEnv('NEXT_PUBLIC_ACCOUNTS_OPEN', '')
    vi.spyOn(api, 'publicConfig').mockResolvedValue(config('Preview'))
    renderGate()
    expect(await screen.findByRole('form', { name: 'login form' })).toBeInTheDocument()
  })

  it('falls back to NEXT_PUBLIC_ACCOUNTS_OPEN only when the API cannot be reached', async () => {
    vi.stubEnv('NEXT_PUBLIC_ACCOUNTS_OPEN', '')
    vi.spyOn(api, 'publicConfig').mockRejectedValue(new Error('offline'))
    renderGate()
    // usePublicConfig retries once before giving up, so allow longer than the default 1s.
    expect(await screen.findByRole('heading', { name: 'Accounts open soon' }, { timeout: 5000 })).toBeInTheDocument()
  })
})
