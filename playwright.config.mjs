import { defineConfig } from '@playwright/test';

const baseURL = 'http://127.0.0.1:4173/';
export default defineConfig({
  testDir: './tests',
  forbidOnly: true,
  reporter: 'list',
  use: {
    baseURL,
    channel: process.env.PW_CHANNEL || undefined,
    viewport: { width: 390, height: 844 }
  },
  webServer: {
    command: 'python3 -m http.server 4173 --bind 127.0.0.1 --directory .test-site',
    url: baseURL,
    stderr: 'ignore'
  }
});
