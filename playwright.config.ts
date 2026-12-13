// Playwright setup: builds the static export, serves it on a local port and runs the e2e files.
import { defineConfig, devices } from '@playwright/test';

// The web server rebuilds first so e2e always tests the current static export. It never
// reuses a running server, which could belong to another checkout. If 4173 is taken, set E2E_PORT.
const port = Number(process.env.E2E_PORT ?? 4173);

export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  // One worker: the 3D scene compiles shaders in software WebGL here, and parallel pages starve each other.
  workers: 1,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: { baseURL: `http://127.0.0.1:${port}` },
  webServer: {
    command: `npm run build && node scripts/serve.ts out ${port}`,
    url: `http://127.0.0.1:${port}`,
    reuseExistingServer: false,
    timeout: 180_000,
  },
  projects: [
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
        launchOptions: { args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader'] },
      },
    },
  ],
});
