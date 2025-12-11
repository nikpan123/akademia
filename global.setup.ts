import { chromium, FullConfig } from '@playwright/test'
import * as dotenv from 'dotenv'
import * as path from 'path'
import * as fs from 'fs'

dotenv.config()

async function globalSetup(config: FullConfig) {
    const gitlabEmail = process.env.GITLAB_EMAIL
    const gitlabPassword = process.env.GITLAB_PASSWORD

    if (!gitlabEmail || !gitlabPassword) {
        throw new Error('Brak zmiennych środowiskowych GITLAB_EMAIL / GITLAB_PASSWORD. ' + 'Uzupełnij je w .env przed uruchomieniem testów.')
    }

    // weź baseURL z configu, a jeśli nie ma – fallback
    const baseURL = (config.projects[0]?.use as any)?.baseURL ?? 'https://akademia.gwodev.pl'

    // w CI headless, lokalnie można zostawić okno przeglądarki
    const browser = await chromium.launch({
        headless: process.env.CI ? true : false,
    })
    const context = await browser.newContext()
    const page = await context.newPage()

    try {
        // 1. Wejście na Akademię – powinno przekierować na GitLaba
        await page.goto(baseURL, { waitUntil: 'networkidle' })

        await page.waitForURL('**/gitlab.gwo.pl/users/sign_in**', {
            timeout: 30_000,
        })

        // 2. Logowanie do GitLaba
        await page.locator('#user_login').fill(gitlabEmail)
        await page.locator('#user_password').fill(gitlabPassword)
        await page.locator('button[type="submit"]').click()

        // 3. Powrót na Akademię
        await page.waitForURL('**/akademia.gwodev.pl/**', {
            timeout: 30_000,
        })
        await page.waitForLoadState('networkidle')

        // 4. Upewnij się, że katalog .auth istnieje
        const storagePath = path.resolve(__dirname, '.auth', 'user.json')
        fs.mkdirSync(path.dirname(storagePath), { recursive: true })

        // 5. Zapis sesji
        await context.storageState({ path: storagePath })

        console.log('✅ Global setup: zalogowano i zapisano sesję do', storagePath)
    } catch (error) {
        const screenshotPath = path.resolve(__dirname, 'setup-error.png')
        await page.screenshot({ path: screenshotPath, fullPage: true })
        console.error('❌ Global setup nie powiódł się. Screenshot:', screenshotPath)
        throw error
    } finally {
        await browser.close()
    }
}

export default globalSetup
