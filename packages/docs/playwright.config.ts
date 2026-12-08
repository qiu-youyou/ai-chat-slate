import { defineConfig } from '@playwright/test'

const baseURL = 'http://127.0.0.1:4180'

export default defineConfig({
  testDir: './e2e',
  outputDir: './.vitepress/cache/playwright',
  use: { baseURL, browserName: 'chromium' },
  webServer: {
    command: 'pnpm preview --host 127.0.0.1 --port 4180 --strictPort',
    url: baseURL + '/playground',
  },
})
