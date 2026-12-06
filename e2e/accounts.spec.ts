import { expect, test } from '@playwright/test'
import { mockApi } from './helpers'

// Register -> OTP -> onboarding -> dashboard, against the mocked API.

for (const width of [390, 1440]) {
  test(`register, verify, onboard and reach the dashboard at ${width}px`, async ({ page }) => {
    test.setTimeout(120_000)
    const api = await mockApi(page)
    await page.setViewportSize({ width, height: width < 768 ? 844 : 900 })

    await page.goto('/register')
    await page.getByLabel('Email').fill(`flow-${width}@example.test`)
    await page.getByLabel('Password').fill('a long passphrase')
    await page.getByRole('checkbox', { name: /18 or older/ }).check()
    await page.getByRole('button', { name: 'Create account' }).click()
    await expect(page).toHaveURL(/\/verify\?email=/)
    expect(api.registered[0]).toMatchObject({ email: `flow-${width}@example.test`, acceptTerms: true, marketingConsent: false })

    // A wrong code shows the API's message; the right one signs in.
    await page.getByLabel('Digit 1 of 6').fill('9')
    await page.getByLabel('Digit 1 of 6').press('Backspace')
    await page.getByLabel('Digit 1 of 6').click()
    await page.keyboard.insertText('111111')
    await expect(page.getByRole('alert').first()).toContainText('invalid or has expired')
    for (let i = 0; i < 6; i++) await page.getByLabel('Digit 6 of 6').press('Backspace')
    await page.getByLabel('Digit 1 of 6').click()
    await page.keyboard.insertText('123456')

    await expect(page).toHaveURL(/\/onboarding/)
    await page.getByText('Creator', { exact: true }).click()
    await page.getByRole('button', { name: 'Continue' }).click()
    await page.getByLabel('Handle').fill(`flow${width}`)
    await page.getByRole('button', { name: 'CS2' }).click()
    await page.getByLabel('City').selectOption('Lagos')
    await page.getByRole('button', { name: 'Continue' }).click()
    await expect(page.getByRole('heading', { name: `You're in, flow${width}` })).toBeVisible()
    await page.getByRole('button', { name: 'Go to dashboard' }).click()

    await expect(page).toHaveURL(/\/dashboard$/)
    await expect(page.getByRole('heading', { level: 1 })).toContainText(`flow${width}`)
    expect(api.profileUpdates).toEqual([
      { userType: 'Creator' },
      expect.objectContaining({ handle: `flow${width}`, games: ['CS2'], city: 'Lagos', completeOnboarding: false }),
      expect.objectContaining({ completeOnboarding: true }),
    ])
  })
}

test('login keeps the access token out of storage', async ({ page }) => {
  await mockApi(page, { signedIn: true })
  await page.context().addCookies([{ name: 'kv_session', value: '1', url: 'http://localhost:3200' }])
  await page.goto('/dashboard')
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  const stored = await page.evaluate(() => JSON.stringify({ ...localStorage }) + JSON.stringify({ ...sessionStorage }) + document.cookie)
  expect(stored).not.toContain('e2e-access-token')
})
