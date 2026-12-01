import { expect, test } from '@playwright/test'
import { mockApi } from './helpers'

for (const width of [390, 1440]) {
  test(`waitlist signup shows success against the mocked API at ${width}px`, async ({ page }) => {
    const api = await mockApi(page)
    await page.setViewportSize({ width, height: width < 768 ? 844 : 900 })
    await page.goto('/')

    await page.getByRole('banner').getByRole('button', { name: /join kultvibe/i }).click()
    const dialog = page.getByRole('dialog')
    await expect(dialog).toBeVisible()

    await dialog.getByLabel('Full name').fill('E2E Tester')
    await dialog.getByLabel('Email address').fill(`e2e-${width}@example.test`)
    await dialog.getByRole('button', { name: 'Join the waitlist' }).click()

    await expect(dialog.getByRole('status')).toContainText("You're on the list")
    expect(api.signups).toHaveLength(1)
    expect(api.signups[0]).toMatchObject({ fullName: 'E2E Tester', email: `e2e-${width}@example.test` })
  })
}
