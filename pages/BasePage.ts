import { Page, Locator } from '@playwright/test'
import { getEnvironment } from '../config/environments'

const DEFAULT_TIMEOUT = 10_000
const NAV_TIMEOUT = 30_000

export class BasePage {
    readonly page: Page
    protected readonly env = getEnvironment()

    readonly favicon: Locator

    // Header
    readonly kontaktLink: Locator
    readonly desktopLogo: Locator

    // Lokatory cookies
    readonly cookiePanel: Locator
    readonly cookieText: Locator
    readonly cookieLink: Locator
    readonly cookiesModal: Locator
    readonly cookiesAcceptButton: Locator

    // Stopka
    readonly adres: Locator
    readonly cookiesInfo: Locator
    readonly cookiesLink: Locator
    readonly politykaPrywatnosciButton: Locator
    readonly regulaminSzkolenButton: Locator
    readonly gwoButton: Locator
    readonly facebookButton: Locator
    readonly gwoIcon: Locator
    readonly fbIcon: Locator

    // Lokatory logowania - wspólne dla Akademii
    readonly zalogujButton: Locator
    readonly loginInput: Locator
    readonly passwordInput: Locator
    readonly submitButton: Locator
    readonly passwordButton: Locator
    readonly accountButton: Locator
    readonly errorMessage: Locator

    // Panel dostępności
    readonly accToolbar: Locator
    readonly toggleAccButton: Locator
    readonly smallLetter: Locator
    readonly bigLetter: Locator
    readonly darkContrast: Locator
    readonly grayscale: Locator
    readonly underlineLinks: Locator

    // Mobile menu
    readonly menuButton: Locator
    readonly menuItems: Locator
    readonly mobileLogo: Locator

    constructor(page: Page) {
        this.page = page

        this.favicon = page.locator('link[rel="icon"]')

        // Header
        this.kontaktLink = page.getByRole('link', { name: 'Kontakt' })
        this.desktopLogo = page.locator('.head__logo:not(.logo__mobile)').first()

        // Cookies
        this.cookiePanel = page.locator('.cookie-panel')
        this.cookieText = page.locator('.cookie-panel__text')
        this.cookieLink = page.locator('.cookie-panel__link')
        this.cookiesModal = page.locator('text=Dbamy o Twoją prywatność')
        this.cookiesAcceptButton = page.locator('button:has-text("Akceptuję i przechodzę do Serwisu")')

        // Stopka
        this.adres = page.locator('.footer__powered-text')
        this.cookiesInfo = this.adres
        this.cookiesLink = page.locator('.footer__powered-text a[href*="polityka-plikow-cookies"]')
        this.politykaPrywatnosciButton = page.getByRole('link', {
            name: 'Polityka prywatności',
        })
        this.regulaminSzkolenButton = page.getByRole('link', {
            name: 'Regulamin szkoleń',
        })
        this.gwoButton = page.locator('a[href="https://gwo.pl/"]')
        this.facebookButton = page.locator('a[href="https://pl-pl.facebook.com/GdanskieWydawnictwoOswiatowe"]')
        this.gwoIcon = page.locator('.footer__socials a[href*="gwo.pl"] img')
        this.fbIcon = page.locator('.footer__socials a[href*="facebook"] img')

        // Logowanie
        this.zalogujButton = page.locator('a:has-text("Zaloguj"), button:has-text("Zaloguj")').first()
        this.loginInput = page.getByTestId('login').getByRole('textbox')
        this.passwordInput = page.getByTestId('password').getByRole('textbox')
        this.submitButton = page.getByTestId('send')
        this.passwordButton = page.getByTestId('forgottenPassword')
        this.accountButton = page.getByTestId('registerAccount')
        this.errorMessage = page.getByTestId('errorPanel')

        // Panel dostępności
        this.accToolbar = page.locator('#b-acc-toolbarWrap')
        this.toggleAccButton = page.locator('[title="Opcje dostępności"]')
        this.smallLetter = page.locator('.small-letter')
        this.bigLetter = page.locator('.big-letter')
        this.darkContrast = page.locator('.b-acc-dark-btn')
        this.grayscale = page.locator('.b-acc-grayscale')
        this.underlineLinks = page.locator('.b-acc-toggle-underline')

        // Mobile menu
        this.menuButton = page.getByRole('banner').getByRole('button')
        this.menuItems = page.locator('.menu-links__items').first()
        this.mobileLogo = page.locator('.logo__mobile')
    }

    // ============ PRIVATE HELPERS ============

    private escapeRegex(str: string): string {
        return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    }

    // ============ COOKIES ============

    async akceptujCookiesJesliWidoczne(): Promise<void> {
        try {
            await this.cookiesModal.waitFor({ state: 'visible', timeout: 3000 })
            await this.cookiesAcceptButton.click()
            await this.cookiesModal.waitFor({ state: 'hidden', timeout: 5000 })
        } catch {
            // Modal się nie pojawił – OK, kontynuujemy
        }
    }

    // ============ NAWIGACJA ============

    async otworzStrone(url: string): Promise<void> {
        try {
            await this.page.goto(url, {
                waitUntil: 'domcontentloaded',
                timeout: NAV_TIMEOUT,
            })
            await this.akceptujCookiesJesliWidoczne()
        } catch (error) {
            console.error(`Nie udało się otworzyć strony: ${url}`, error)
            throw error
        }
    }

    async otworzAkademie(): Promise<void> {
        await this.otworzStrone(this.env.akademia)
    }

    async przejdzNaPolitykePrywatnosci(): Promise<void> {
        await this.politykaPrywatnosciButton.click()
        await this.page.waitForURL('**/polityka-prywatnosci**', {
            timeout: NAV_TIMEOUT,
        })
    }

    async przejdzNaRegulaminSzkolen(): Promise<void> {
        await this.regulaminSzkolenButton.click()
        await this.page.waitForURL('**/regulaminy**', {
            timeout: NAV_TIMEOUT,
        })
    }

    async przejdzNaKontakt(): Promise<void> {
        await this.kontaktLink.click()
        await this.page.waitForURL('**/kontakt**', {
            timeout: NAV_TIMEOUT,
        })
    }

    async przejdzNaGwo(): Promise<void> {
        await this.gwoButton.click()
        await this.page.waitForLoadState('networkidle')
    }

    async przejdzNaFacebook(): Promise<void> {
        await this.facebookButton.click()
        await this.page.waitForLoadState('networkidle')
    }

    // ============ LOGOWANIE ============

    async kliknijZaloguj(): Promise<void> {
        await this.zalogujButton.click()
    }

    async czekajNaStroneMojeGwo(): Promise<void> {
        const base = this.escapeRegex(this.env.moje)
        await this.page.waitForURL(new RegExp(`^${base}.*`), {
            timeout: DEFAULT_TIMEOUT,
        })
        await this.waitForLoadState()
    }

    async wypelnijFormularzLogowania(login: string, password: string): Promise<void> {
        await this.loginInput.fill(login)
        await this.passwordInput.fill(password)
    }

    async kliknijZalogujSie(): Promise<void> {
        await this.submitButton.click()
    }

    async czekajNaPowrotNaAkademie(): Promise<void> {
        const base = this.escapeRegex(this.env.akademia)
        await this.page.waitForURL(new RegExp(`^${base}.*`), {
            timeout: NAV_TIMEOUT,
        })
        await this.waitForLoadState()
    }

    async zalogujSieNaAkademie(login: string, password: string): Promise<void> {
        await this.kliknijZaloguj()
        await this.czekajNaStroneMojeGwo()
        await this.wypelnijFormularzLogowania(login, password)
        await this.kliknijZalogujSie()
        await this.czekajNaPowrotNaAkademie()
    }

    async kliknijNiePamietamHasla(): Promise<void> {
        await this.passwordButton.click()
        await this.page.waitForURL(/.*\/przypomnienie-hasla.*/, {
            timeout: DEFAULT_TIMEOUT,
        })
    }

    async kliknijNieMamKonta(): Promise<void> {
        await this.accountButton.click()
        await this.page.waitForURL(/.*\/rejestracja.*/, {
            timeout: DEFAULT_TIMEOUT,
        })
    }

    async sprawdzBladLogowania(): Promise<void> {
        await this.errorMessage.waitFor({ state: 'visible', timeout: DEFAULT_TIMEOUT })
    }

    // ============ UTILITY ============

    async waitForLoadState(): Promise<void> {
        await this.page.waitForLoadState('networkidle')
    }

    async debugWaitForElement(locator: Locator, name: string, timeout: number = DEFAULT_TIMEOUT): Promise<void> {
        const safeName = name.replace(/\W+/g, '_')
        console.log(`Oczekiwanie na element: ${name}`)
        const startTime = Date.now()

        try {
            await locator.waitFor({ state: 'visible', timeout })
            console.log(`✓ Element ${name} znaleziony po ${Date.now() - startTime}ms`)
        } catch (error) {
            console.error(`✗ Element ${name} nie znaleziony po ${Date.now() - startTime}ms`)

            await this.page.screenshot({
                path: `debug-${safeName}-${Date.now()}.png`,
                fullPage: true,
            })
            throw error
        }
    }
}
