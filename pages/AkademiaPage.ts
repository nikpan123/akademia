import { Page, Locator } from '@playwright/test'
import { BasePage } from './BasePage'

export class AkademiaPage extends BasePage {
    // Główne sekcje
    readonly szkoleniaDlaNauczycieliButton: Locator
    readonly szkoleniaDlaRadPedagogicznychButton: Locator
    readonly oAkademiiButton: Locator
    readonly wylogujButton: Locator
    readonly logoButton: Locator
    readonly kontaktButton: Locator
    readonly homePageLinks: Locator
    readonly newsletterLink: Locator

    // O akademii
    readonly oAkademiiTekst: Locator
    readonly oAkademiiHeading: Locator
    readonly pobierzButton: Locator

    // Newsletter
    readonly newsletterEmail: Locator
    readonly newsletterSubmitButton: Locator
    readonly newsletterRodo: Locator
    readonly newsletterMessage: Locator
    readonly newsletterError: Locator
    readonly newsletterEmailRodoError: Locator
    readonly newsletterText: Locator
    readonly newsletterRodoText: Locator

    constructor(page: Page) {
        super(page)

        // Główne przyciski / linki
        this.szkoleniaDlaNauczycieliButton = page.getByRole('link', {
            name: /szkolenia dla nauczycieli/i,
        })
        this.szkoleniaDlaRadPedagogicznychButton = page.getByRole('link', {
            name: /szkolenia dla rad pedagogicznych/i,
        })
        this.oAkademiiButton = page.getByRole('link', { name: /O Akademii/i })

        this.wylogujButton = page.locator('a:has-text("Wyloguj")')

        // aliasy do lokatorów z BasePage
        this.logoButton = page.locator('.head__logo a').first()
        this.kontaktButton = this.kontaktLink

        this.homePageLinks = page.locator('.home-page-links')
        this.newsletterLink = page.locator('.newsletter-link')

        // O Akademii
        this.oAkademiiTekst = page.locator('.page-description__description')
        this.oAkademiiHeading = page.getByRole('heading', {
            name: 'O Akademii',
            level: 2,
        })
        this.pobierzButton = page.getByRole('button', { name: 'Pobierz' })

        // Newsletter
        this.newsletterEmail = page.locator('#newsletter_form_email')
        this.newsletterSubmitButton = page.getByRole('button', { name: /Zapisuję się/i })

        // checkbox RODO – łapiemy input, nie span
        this.newsletterRodo = page.locator('.newsletter-link .input__checkbox label')
        this.newsletterRodoText = page.locator('.newsletter-link .input__checkbox label span')

        this.newsletterMessage = page.locator('small.--color-green')
        this.newsletterError = page.locator('.error-alert')
        this.newsletterEmailRodoError = page.locator('.error-alert.active.left')
        this.newsletterText = page.locator('.newsletter-link p')
    }

    // ============ NAWIGACJA ============

    async przejdzNaSzkoleniaDlaNauczycieli(): Promise<void> {
        await this.szkoleniaDlaNauczycieliButton.click()
        await this.page.waitForURL('**/szkolenia-dla-nauczycieli**')
    }

    async przejdzNaSzkoleniaDlaRadPedagogicznych(): Promise<void> {
        await this.szkoleniaDlaRadPedagogicznychButton.click()
        await this.page.waitForURL('**/szkolenia-dla-rad-pedagogicznych**')
    }

    async przejdzNaOAkademii(): Promise<void> {
        await this.oAkademiiButton.click()
        await this.page.waitForURL('**/o-akademii**')
    }

    async przejdzNaStroneGlownaPrzezLogo(): Promise<void> {
        await this.logoButton.click()
        await this.page.waitForURL('**/akademia**', { timeout: 30_000 })
    }

    // ============ NEWSLETTER ============

    async wypelnijFormularzNewslettera(email: string, zaznaczRodo: boolean = true): Promise<void> {
        await this.newsletterEmail.fill(email)

        if (zaznaczRodo) {
            // klikamy label, który zawiera input[type=checkbox]
            await this.newsletterRodo.click()
            // albo:
            // await this.newsletterRodo.check()
        }

        await this.newsletterSubmitButton.click()
    }
}
