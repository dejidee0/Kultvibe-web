import { render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { AccountsGate } from '@/components/auth/AuthFrame'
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

  it('shows "accounts open soon" with the waitlist instead of the form while off', () => {
    vi.stubEnv('NEXT_PUBLIC_ACCOUNTS_OPEN', '')
    render(<AccountsGate><form aria-label="login form" /></AccountsGate>)
    expect(screen.getByRole('heading', { name: 'Accounts open soon' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /join the waitlist/i })).toBeInTheDocument()
    expect(screen.queryByRole('form', { name: 'login form' })).toBeNull()
  })

  it('renders the real screen when on', () => {
    vi.stubEnv('NEXT_PUBLIC_ACCOUNTS_OPEN', 'true')
    render(<AccountsGate><form aria-label="login form" /></AccountsGate>)
    expect(screen.getByRole('form', { name: 'login form' })).toBeInTheDocument()
  })
})
