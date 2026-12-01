import { expect, test } from '@playwright/test'
import { hasHorizontalScroll, mockApi } from './helpers'

for (const width of [320, 390, 768, 1440]) {
  test(`/design-system renders at ${width}px with no horizontal scroll`, async ({ page }) => {
    await mockApi(page)
    await page.setViewportSize({ width, height: width < 768 ? 844 : 900 })
    const response = await page.goto('/design-system')
    expect(response?.status()).toBe(200)
    await expect(page.getByRole('heading', { level: 1, name: /design system/i })).toBeVisible()
    await expect(page.getByRole('button', { name: /slide to withdraw/i })).toBeVisible()
    expect(await hasHorizontalScroll(page)).toBe(false)
  })
}
