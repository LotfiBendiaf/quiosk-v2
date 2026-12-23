import { defineConfig } from '@playwright/test';
export default defineConfig({
  testDir: './tests/uat',
  use: { baseURL: process.env.UAT_BASE_URL, browserName: 'chromium' },
  workers: 1,
});
