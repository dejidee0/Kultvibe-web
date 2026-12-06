/**
 * The accounts mode (Closed, Preview, Open) comes from the API at runtime: GET /api/public/config
 * (see useAccountsMode in lib/auth/session.tsx), so the owner switches it in admin settings with no
 * redeploy. NEXT_PUBLIC_ACCOUNTS_OPEN is only the fallback when that call fails.
 */
export function accountsOpen(): boolean {
  return process.env.NEXT_PUBLIC_ACCOUNTS_OPEN === 'true'
}

export type AccountsMode = 'Closed' | 'Preview' | 'Open'

/** Fallback mode when the API cannot be reached. */
export function envAccountsMode(): AccountsMode {
  return accountsOpen() ? 'Open' : 'Closed'
}

export function parseAccountsMode(value: string | null | undefined): AccountsMode | null {
  return value === 'Closed' || value === 'Preview' || value === 'Open' ? value : null
}

/** Only same-site relative paths, so ?returnTo= can never become an open redirect. */
export function safeReturnTo(value: string | null | undefined, fallback = '/dashboard'): string {
  return value && value.startsWith('/') && !value.startsWith('//') && !value.includes('\\') ? value : fallback
}

/**
 * NEXT_PUBLIC_PHONE_VERIFICATION shows the phone step. Off unless "true"; it must match the API's
 * Features:PhoneVerification (the API returns 404 for the phone endpoints while that is off).
 */
export function phoneVerificationEnabled(): boolean {
  return process.env.NEXT_PUBLIC_PHONE_VERIFICATION === 'true'
}
