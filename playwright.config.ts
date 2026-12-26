import { defineConfig } from '@playwright/test'

// Tests run against the built site, so run `npm run build` first.
export default defineConfig({
  testDir: 'tests',
  fullyParallel: true,
  reporter: 'line',
  use: { baseURL: 'http://localhost:4173', channel: process.env.CI ? undefined : 'chrome' },
  webServer: { command: 'npx serve .output/public -l 4173 -L', url: 'http://localhost:4173', reuseExistingServer: !process.env.CI },
})
