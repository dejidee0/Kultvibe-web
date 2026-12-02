import { defineConfig, devices } from '@playwright/test'

// End-to-end tests run against a production build (`next build && next start`), never
// `next dev`, and never against the real API: NEXT_PUBLIC_API_BASE_URL points at an
// unresolvable .test host and every API call is mocked with page.route.
const PORT = Number(process.env.E2E_PORT ?? 3200)
export const MOCK_API = 'http://api.kultvibe.test'

export default defineConfig({
  testDir: './e2e',
  timeout: 60_000,
  expect: { timeout: 10_000 },
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: [['list']],
  use: {
    baseURL: `http://localhost:${PORT}`,
    // Locally use the installed Chrome; CI uses Playwright's bundled Chromium.
    channel: process.env.CI ? undefined : 'chrome',
    trace: 'retain-on-failure',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: `npm run build && npm run start -- -p ${PORT}`,
    url: `http://localhost:${PORT}`,
    timeout: 20 * 60_000,
    // E2E_REUSE=1 runs against a server already started with the same env (faster reruns).
    reuseExistingServer: process.env.E2E_REUSE === '1',
    env: {
      NEXT_PUBLIC_API_BASE_URL: MOCK_API,
      // Lets the production server render /design-system for these tests only.
      KV_DESIGN_SYSTEM: '1',
      // Account screens are tested open; the closed state is covered by Vitest and the smoke checks.
      NEXT_PUBLIC_ACCOUNTS_OPEN: 'true',
      NEXT_TELEMETRY_DISABLED: '1',
    },
  },
})
