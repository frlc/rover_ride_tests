import { existsSync } from 'node:fs'
import { defineConfig, devices } from '@playwright/test'

if (existsSync('.env')) process.loadEnvFile()

const baseURL = process.env.BASE_URL ?? 'http://localhost:3000'

export default defineConfig({
  testDir: './playwright/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : 1,
  reporter: [
    ['list'],
    ['html', { outputFolder: 'reports/html', open: 'never' }],
    ['junit', { outputFile: 'reports/junit.xml' }],
    ['@estruyf/github-actions-reporter', { title: 'Regressão Rover Ride', useDetails: true, showError: true }],
  ],
  use: {
    baseURL,
    /* Evidência só das falhas. Sem vídeo: o trace já tem a tela de cada ação. */
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'off',
  },
  projects: [
    {
      name: 'kiosk',
      testDir: './playwright/e2e/kiosk',
      use: {
        ...devices['Desktop Chrome'],
        baseURL,
      },
    },
  ],
})
