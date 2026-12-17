import { defineConfig } from '@playwright/test';
import 'dotenv/config';

export default defineConfig({
  testDir: './tests/admin',
  use: { baseURL: 'http://localhost:3001', browserName: 'chromium' },
  workers: 1,
  webServer: {
    command:
      'AUTH_DEV_MAILBOX=1 BETTER_AUTH_URL=http://localhost:3001 pnpm dev --port 3001',
    url: 'http://localhost:3001',
    reuseExistingServer: false,
    timeout: 120_000,
  },
});
