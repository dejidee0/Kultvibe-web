import { expect, test } from '@playwright/test'
import { mockApi } from './helpers'

for (const width of [390, 1440]) {
  test(`waitlist signup shows success against the mocked API at ${width}px`, async ({ page }) => {
    const api = await mockApi(page)
    await page.setViewportSize({ width, height: width < 768 ? 844 : 900 })
    await page.goto('/')

    await page.getByRole('banner').getByRole('button', { name: /^join/i }).click()
    const dialog = page.getByRole('dialog')
    await expect(dialog).toBeVisible()

    await dialog.getByLabel('Full name').fill('E2E Tester')
    await dialog.getByLabel('Email address').fill(`e2e-${width}@example.test`)
    await dialog.getByRole('button', { name: 'Join the waitlist' }).click()

    await expect(dialog.getByRole('status').first()).toContainText("You're on the list")
    expect(api.signups).toHaveLength(1)
    expect(api.signups[0]).toMatchObject({ fullName: 'E2E Tester', email: `e2e-${width}@example.test` })
    // Founding note and the signer's own referral link, WhatsApp first.
    await expect(dialog.getByText(/become Founding Members/)).toBeVisible()
    await expect(dialog.getByLabel('Your referral link')).toContainText('?ref=WAIT1234')
    await expect(dialog.getByRole('link', { name: 'Share on WhatsApp' })).toHaveAttribute('href', /wa\.me\/\?text=.*WAIT1234/)
  })

  test(`?ref= and ?source= reach the waitlist signup at ${width}px`, async ({ page }) => {
    const api = await mockApi(page)
    await page.setViewportSize({ width, height: width < 768 ? 844 : 900 })
    await page.goto('/?ref=FRIEND12&utm_source=tiktok')
    await page.getByRole('banner').getByRole('button', { name: /^join/i }).click()
    const dialog = page.getByRole('dialog')
    await dialog.getByLabel('Full name').fill('Ref Tester')
    await dialog.getByLabel('Email address').fill(`ref-${width}@example.test`)
    await dialog.getByRole('button', { name: 'Join the waitlist' }).click()
    await expect(dialog.getByRole('status').first()).toContainText("You're on the list")
    expect(api.signups[0]).toMatchObject({ referralCode: 'FRIEND12', source: 'tiktok' })
  })
}
