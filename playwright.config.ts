import { defineConfig, devices } from '@playwright/test'

export default defineConfig({
    testDir: './tests',
    globalSetup: require.resolve('./global.setup'),

    // Globalny timeout na pojedynczy test
    timeout: 120_000,

    // W CI blokujemy przypadkowe .only
    forbidOnly: !!process.env.CI,

    // Liczba workerów: mniej w CI, lokalnie automatycznie dobierane
    workers: process.env.CI ? 2 : undefined,

    // Retries tylko w CI (np. na flaky dev-owym środowisku)
    retries: process.env.CI ? 2 : 0,

    // Raport
    reporter: 'html',

    use: {
        baseURL: 'https://akademia.gwodev.pl',
        storageState: '.auth/user.json',

        // Debug / diagnostyka
        trace: 'on-first-retry',
        screenshot: 'only-on-failure',
        video: 'retain-on-failure',
    },

    projects: [
        {
            name: 'chromium',
            use: {
                ...devices['Desktop Chrome'],
            },
        },
    ],
})
