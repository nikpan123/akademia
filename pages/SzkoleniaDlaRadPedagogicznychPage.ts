import { Page, Locator } from '@playwright/test'
import { BasePage } from './BasePage'

export class SzkoleniaDlaRadPedagogicznychPage extends BasePage {
    // Lokatory (to, co może być używane na zewnątrz – zostawiłem jako readonly)
    readonly clearButton: Locator
    readonly changeViewButton: Locator
    readonly subjectFilter: Locator
    readonly levelFilter: Locator
    readonly topicFilter: Locator
    readonly typeFilter: Locator
    readonly otherFilter: Locator
    readonly szkoleniaDlaRadLinks: Locator
    readonly loadingSzkolenia: Locator
    readonly header: Locator

    constructor(page: Page) {
        super(page)

        this.clearButton = page.getByRole('button', {
            name: 'Wyczyść wyniki wyszukiwania',
        })
        this.changeViewButton = page.locator('.view-switcher')
        this.subjectFilter = page.locator('.filter-item__title:has-text("Tematyka")')
        this.levelFilter = page.locator('.filter-item__title:has-text("Poziom nauczania")')
        this.topicFilter = page.locator('.filter-item__title:has-text("Zagadnienia")')
        this.typeFilter = page.locator('.filter-item__title:has-text("Typy szkoleń")')
        this.otherFilter = page.locator('.filter-item__title:has-text("Inne kategorie")')
        this.szkoleniaDlaRadLinks = page.locator('.education-board-list__items .education-board-product .education-board-product__link')
        this.loadingSzkolenia = page.locator('.education-board-list__items .loading-state')
        this.header = page.getByRole('heading', {
            name: 'Wyszukaj szkolenie',
            level: 1,
        })
    }

    // ============ NAWIGACJA ============

    async otworzSzkoleniaDlaRadPedagogicznych(): Promise<void> {
        await this.otworzStrone(`${this.env.akademia}/szkolenia-dla-rad-pedagogicznych`)

        // Upewniamy się, że strona faktycznie się załadowała i lista jest gotowa
        await this.header.waitFor({ state: 'visible' })
        await this.poczekajNaListeSzkolen()
    }

    async otworzLosoweSzkolenieDlaRad(): Promise<string> {
        await this.poczekajNaListeSzkolen()

        const liczbaSzkolen = await this.szkoleniaDlaRadLinks.count()

        if (liczbaSzkolen === 0) {
            throw new Error('Brak szkoleń dla rad pedagogicznych na liście – sprawdź ładowanie.')
        }

        const losowyIndeks = this.losujIndeks(liczbaSzkolen)
        console.log(`Wybrano szkolenie na indeksie: ${losowyIndeks} (z ${liczbaSzkolen} dostępnych)`)

        const losowyLink = this.szkoleniaDlaRadLinks.nth(losowyIndeks)
        await losowyLink.waitFor({ state: 'visible' })

        const nazwaSzkolenia = (await losowyLink.textContent())?.trim() ?? ''

        if (!nazwaSzkolenia) {
            throw new Error('Nie udało się pobrać nazwy losowego szkolenia.')
        }

        // Dobrą praktyką jest czekać na nawigację razem z kliknięciem
        await Promise.all([this.page.waitForLoadState('domcontentloaded'), losowyLink.click()])

        return nazwaSzkolenia
    }

    // ============ METODY POMOCNICZE ============

    private async poczekajNaListeSzkolen(): Promise<void> {
        // Czekamy aż sieć ucichnie + zniknie loader listy szkoleń
        await this.page.waitForLoadState('networkidle')
        await this.loadingSzkolenia.waitFor({ state: 'hidden' })
    }

    private losujIndeks(liczbaElementow: number): number {
        return Math.floor(Math.random() * liczbaElementow)
    }
}
