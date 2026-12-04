/**
 * NEXT_PUBLIC_ACCOUNTS_OPEN gates every account screen. Off (unset) in production: /login and
 * /register show "accounts open soon" and the site keeps collecting waitlist signups. It is
 * baked in at build time, like every NEXT_PUBLIC_ variable. The API has its own switch
 * (Features:AccountsOpen) and stays the authority.
 */
export function accountsOpen(): boolean {
  return process.env.NEXT_PUBLIC_ACCOUNTS_OPEN === 'true'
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
