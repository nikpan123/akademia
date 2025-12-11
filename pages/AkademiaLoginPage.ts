import { Page } from '@playwright/test'
import { BasePage } from './BasePage'

/**
 * Strona logowania do Akademii.
 * Dziedziczy wszystkie lokatory i metody logowania z BasePage.
 * Służy głównie jako semantyczny wrapper pod testy logowania.
 */
export class AkademiaLoginPage extends BasePage {
    constructor(page: Page) {
        super(page)
    }

    /**
     * Otwórz Akademię (stronę główną), skąd zaczyna się flow logowania.
     */
    async otworzStroneLogowania(): Promise<void> {
        await this.otworzAkademie()
    }

    /**
     * Pełny flow logowania na Akademię – deleguje do BasePage.zalogujSieNaAkademie.
     */
    async zalogujSieNaAkademieUzytkownikiem(login: string, password: string): Promise<void> {
        await this.zalogujSieNaAkademie(login, password)
    }

    /**
     * Opcjonalnie: logowanie domyślnym użytkownikiem z ENV (np. do smoke testów).
     */
    async zalogujSieDomyslnymUzytkownikiem(): Promise<void> {
        const login = process.env.GWO_LOGIN
        const password = process.env.GWO_PASSWORD

        if (!login || !password) {
            throw new Error('Brak zmiennych środowiskowych GWO_LOGIN / GWO_PASSWORD dla zalogujSieDomyslnymUzytkownikiem')
        }

        await this.zalogujSieNaAkademie(login, password)
    }

    // Jeśli potrzebujesz bardziej „semantycznych” metod, możesz dodać aliasy, np.:

    async kliknijLinkNiePamietamHasla(): Promise<void> {
        await this.kliknijNiePamietamHasla()
    }

    async kliknijLinkNieMamKonta(): Promise<void> {
        await this.kliknijNieMamKonta()
    }

    async oczekujBleduLogowania(): Promise<void> {
        await this.sprawdzBladLogowania()
    }
}
