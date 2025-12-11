import { Page, Locator, expect } from '@playwright/test'
import { BasePage } from './BasePage'

// Typy pomocnicze – żeby nie powtarzać struktur w parametrach

export interface DaneKontaktowe {
    imie: string
    nazwisko: string
    email: string
    telefon: string
}

export interface DaneFaktury {
    nazwa: string
    nip: string
    ulica: string
    nrBudynku: string
    kodPocztowy: string
    miejscowosc: string
    zwolnienieVat: boolean
}

export interface DanePlatnika {
    sameAsBilling: boolean
    nazwa?: string
    ulica?: string
    nrBudynku?: string
    kodPocztowy?: string
    miejscowosc?: string
}

export interface DaneAdresowe {
    kontakt: DaneKontaktowe
    faktura: DaneFaktury
    platnik: DanePlatnika
}

export interface DaneRezerwacji {
    rodzajSzkolenia?: string
    poziomSzkoly?: string
    miejscowosc: string
    data: string
    godzina: string
    liczbaOsob: number
    uwagi?: string
}

export class RezerwacjaSzkoleniaPage extends BasePage {
    // Lokatory formularza rezerwacji (istniejące)
    readonly courseModeSelect: Locator
    readonly schoolLevelSelect: Locator

    // Tom Select - miejscowość
    readonly placeTomSelectControl: Locator
    readonly placeDropdownInput: Locator
    readonly placeDropdown: Locator
    readonly placeSelect: Locator

    // Data i godzina
    readonly dateInput: Locator
    readonly hoursInput: Locator
    readonly quantityInput: Locator

    // Uwagi
    readonly commentCheckbox: Locator
    readonly messageTextarea: Locator
    readonly messageArea: Locator
    readonly symbolCounter: Locator

    // Przyciski
    readonly submitButton: Locator
    readonly nextButton: Locator

    // Komunikaty
    readonly errorAlert: Locator
    readonly validationErrors: Locator

    // Formularz adresowy (reservation-cart-address)
    readonly backToListLink: Locator
    readonly backToReservationLink: Locator
    readonly addressSubmitButton: Locator

    // Dane osoby kontaktowej
    readonly contactFirstNameInput: Locator
    readonly contactLastNameInput: Locator
    readonly contactEmailInput: Locator
    readonly contactPhoneInput: Locator

    // Dane do faktury
    readonly billingCompanyInput: Locator
    readonly billingNipInput: Locator
    readonly billingStreetInput: Locator
    readonly billingStreetNumberInput: Locator
    readonly billingPostcodeInput: Locator
    readonly billingCityInput: Locator
    readonly taxFreeYesRadio: Locator
    readonly taxFreeNoRadio: Locator

    // Dane płatnika
    readonly sameAsBillingCheckbox: Locator
    readonly payerCompanyInput: Locator
    readonly payerStreetInput: Locator
    readonly payerStreetNumberInput: Locator
    readonly payerPostcodeInput: Locator
    readonly payerCityInput: Locator
    readonly addPayerButton: Locator

    // domyślna wartość miejsca (żeby nie mieć "magicznej 64" w kodzie)
    private readonly defaultPlaceValue = '64'

    constructor(page: Page) {
        super(page)

        // Rodzaj i poziom
        this.courseModeSelect = page.locator('#closed_course_add_to_cart_courseMode')
        this.schoolLevelSelect = page.locator('#closed_course_add_to_cart_schoolLevel')

        // Tom Select - miejscowość
        this.placeTomSelectControl = page.locator('#closed_course_add_to_cart_place-ts-control')
        this.placeDropdownInput = page.locator('.ts-dropdown .dropdown-input')
        this.placeDropdown = page.locator('.ts-dropdown')
        this.placeSelect = page.locator('#closed_course_add_to_cart_place')

        // Data, godzina, liczba osób
        this.dateInput = page.locator('#closed_course_add_to_cart_date')
        this.hoursInput = page.locator('#closed_course_add_to_cart_hours')
        this.quantityInput = page.locator('#closed_course_add_to_cart_quantity')

        // Uwagi
        this.commentCheckbox = page.getByText('Dodaj uwagi:')
        this.messageTextarea = page.locator('#closed_course_add_to_cart_message')
        this.messageArea = page.locator('[data-personal-order-form-target="messageArea"]')
        this.symbolCounter = page.locator('[data-personal-order-form-target="symbolCounter"]')

        // Przycisk submit (rezerwacja)
        this.submitButton = page.getByRole('button', { name: 'Rezerwuję' })

        // Komunikaty błędów
        this.errorAlert = page.locator('.error-alert')
        this.validationErrors = page.locator('.validation-error, .error-message')

        // Formularz adresowy
        this.nextButton = page.getByRole('button', { name: 'Dalej' })
        this.backToListLink = page.locator('a.btn.btn-transparent:has-text("Wróć do listy szkoleń")')
        this.backToReservationLink = page.locator('a[href="/rezerwacja"]')
        this.addressSubmitButton = page.locator('#reservation_cart_address_submit')

        // Dane osoby kontaktowej
        this.contactFirstNameInput = page.locator('#reservation_cart_address_customer_firstName')
        this.contactLastNameInput = page.locator('#reservation_cart_address_customer_lastName')
        this.contactEmailInput = page.locator('#reservation_cart_address_customer_email')
        this.contactPhoneInput = page.locator('#reservation_cart_address_customer_phone')

        // Dane do faktury
        this.billingCompanyInput = page.locator('#reservation_cart_address_billingAddress_company')
        this.billingNipInput = page.locator('#reservation_cart_address_billingAddress_nip')
        this.billingStreetInput = page.locator('#reservation_cart_address_billingAddress_street')
        this.billingStreetNumberInput = page.locator('#reservation_cart_address_billingAddress_streetNumber')
        this.billingPostcodeInput = page.locator('#reservation_cart_address_billingAddress_postcode')
        this.billingCityInput = page.locator('#reservation_cart_address_billingAddress_city')
        this.taxFreeYesRadio = page.getByText('TAK', { exact: true })
        this.taxFreeNoRadio = page.getByText('NIE', { exact: true })

        // Dane płatnika
        this.sameAsBillingCheckbox = page.getByText('Dane takie same jak nabywcy')
        this.payerCompanyInput = page.locator('#reservation_cart_address_payersAddress_0_company')
        this.payerStreetInput = page.locator('#reservation_cart_address_payersAddress_0_street')
        this.payerStreetNumberInput = page.locator('#reservation_cart_address_payersAddress_0_streetNumber')
        this.payerPostcodeInput = page.locator('#reservation_cart_address_payersAddress_0_postcode')
        this.payerCityInput = page.locator('#reservation_cart_address_payersAddress_0_city')
        this.addPayerButton = page.locator('#reservation_cart_address_payersAddress_add')
    }

    // ============ FORMULARZ REZERWACJI ============

    async wybierzRodzajSzkolenia(rodzaj: string): Promise<void> {
        const currentValue = await this.courseModeSelect.inputValue()
        if (currentValue !== rodzaj) {
            await this.courseModeSelect.selectOption(rodzaj)
        }
    }

    async wybierzPoziomSzkoly(poziom: string): Promise<void> {
        const currentValue = await this.schoolLevelSelect.inputValue()
        if (currentValue !== poziom) {
            await this.schoolLevelSelect.selectOption(poziom)
        }
    }

    async wybierzMiejscowosc(miejscowosc: string): Promise<void> {
        await this.placeTomSelectControl.click()
        await this.placeDropdown.waitFor({ state: 'visible', timeout: 5000 })

        await this.placeDropdownInput.fill(miejscowosc)

        const firstOption = this.page.locator('.ts-dropdown-content .option').first()
        await firstOption.waitFor({ state: 'visible', timeout: 5000 })
        await firstOption.click()
    }

    private async fillAndAssert(locator: Locator, value: string) {
        await locator.fill(value)
        await expect(locator).toHaveValue(value)
    }

    async wypelnijDate(data: string): Promise<void> {
        await this.dateInput.fill(data)
    }

    async wypelnijGodzine(godzina: string): Promise<void> {
        await this.hoursInput.fill(godzina)
    }

    async wypelnijLiczbeOsob(liczba: string | number): Promise<void> {
        await this.quantityInput.fill(liczba.toString())
    }

    async dodajUwagi(uwagi: string): Promise<void> {
        await this.commentCheckbox.check()
        await this.messageArea.waitFor({ state: 'visible', timeout: 5000 })
        await this.messageTextarea.fill(uwagi)
    }

    async kliknijRezerwuje(): Promise<void> {
        await this.submitButton.click()
    }

    // ============ FORMULARZ ADRESOWY ============

    async wypelnijDaneKontaktowe(dane: { imie: string; nazwisko: string; email: string; telefon: string }): Promise<void> {
        await this.fillAndAssert(this.contactFirstNameInput, dane.imie)
        await this.fillAndAssert(this.contactLastNameInput, dane.nazwisko)
        await this.fillAndAssert(this.contactEmailInput, dane.email)
        await this.fillAndAssert(this.contactPhoneInput, dane.telefon)
    }

    async wypelnijDaneFaktury(dane: {
        nazwa: string
        nip: string
        ulica: string
        nrBudynku: string
        kodPocztowy: string
        miejscowosc: string
        zwolnienieVat: boolean
    }): Promise<void> {
        await this.fillAndAssert(this.billingCompanyInput, dane.nazwa)
        await this.fillAndAssert(this.billingNipInput, dane.nip)
        await this.fillAndAssert(this.billingStreetInput, dane.ulica)
        await this.fillAndAssert(this.billingStreetNumberInput, dane.nrBudynku)
        await this.fillAndAssert(this.billingPostcodeInput, dane.kodPocztowy)
        await this.fillAndAssert(this.billingCityInput, dane.miejscowosc)

        if (dane.zwolnienieVat) {
            await this.taxFreeYesRadio.check()
        } else {
            await this.taxFreeNoRadio.check()
        }
    }

    async wypelnijDanePlatnika(dane: DanePlatnika): Promise<void> {
        if (dane.sameAsBilling) {
            await this.sameAsBillingCheckbox.check()
            return
        }

        await this.sameAsBillingCheckbox.uncheck()

        await this.payerCompanyInput.waitFor({ state: 'visible', timeout: 5000 })

        if (dane.nazwa) await this.payerCompanyInput.fill(dane.nazwa)
        if (dane.ulica) await this.payerStreetInput.fill(dane.ulica)
        if (dane.nrBudynku) await this.payerStreetNumberInput.fill(dane.nrBudynku)
        if (dane.kodPocztowy) await this.payerPostcodeInput.fill(dane.kodPocztowy)
        if (dane.miejscowosc) await this.payerCityInput.fill(dane.miejscowosc)
    }

    async dodajKolejnegoPlatnika(): Promise<void> {
        await this.addPayerButton.click()
    }

    async wyslijFormularzAdresowy(): Promise<void> {
        await Promise.all([this.addressSubmitButton.click()])
    }

    async kliknijPowrotDoListySzkolen(): Promise<void> {
        await this.backToListLink.click()
    }

    async kliknijPowrotDoRezerwacji(): Promise<void> {
        await this.backToReservationLink.click()
    }

    async kliknijDalej(): Promise<void> {
        await this.nextButton.click()
    }

    // ============ WERYFIKACJE ============

    async sprawdzCzyMiejscowoscWybrana(): Promise<boolean> {
        const value = await this.placeSelect.inputValue()
        return value !== '' && value !== this.defaultPlaceValue
    }

    async pobierzLicznikZnakow(): Promise<string> {
        return await this.symbolCounter.innerText()
    }

    async pobierzNumerRezerwacji(): Promise<string> {
        const currentUrl = this.page.url()
        const match = currentUrl.match(/\/rezerwacja\/(\d+)/)
        return match ? match[1] : ''
    }

    async pobierzNumerRezerwacjiZKomunikatu(): Promise<string | null> {
        const text = await this.page.locator('.cart-module__heading').innerText()
        const match = text.match(/\((\d+)\)/)
        return match ? match[1] : null
    }

    async sprawdzCzyNaStroniePotwierdzeniaRezerwacji(): Promise<boolean> {
        return this.page.url().includes('/potwierdzenie/')
    }

    // ============ FORMULARZ ADRESOWY – FLOW KOMPLEKSOWY ============

    async wypelnijFormularzAdresowy(dane: {
        kontakt: { imie: string; nazwisko: string; email: string; telefon: string }
        faktura: {
            nazwa: string
            nip: string
            ulica: string
            nrBudynku: string
            kodPocztowy: string
            miejscowosc: string
            zwolnienieVat: boolean
        }
        platnik: {
            sameAsBilling: boolean
            nazwa?: string
            ulica?: string
            nrBudynku?: string
            kodPocztowy?: string
            miejscowosc?: string
        }
    }): Promise<void> {
        await this.contactFirstNameInput.waitFor({ state: 'visible', timeout: 10000 })

        await this.wypelnijDaneKontaktowe(dane.kontakt)
        await this.wypelnijDaneFaktury(dane.faktura)
        await this.wypelnijDanePlatnika(dane.platnik)
    }

    async zakonczRezerwacje(daneAdresowe: {
        kontakt: { imie: string; nazwisko: string; email: string; telefon: string }
        faktura: {
            nazwa: string
            nip: string
            ulica: string
            nrBudynku: string
            kodPocztowy: string
            miejscowosc: string
            zwolnienieVat: boolean
        }
        platnik: {
            sameAsBilling: boolean
            nazwa?: string
            ulica?: string
            nrBudynku?: string
            kodPocztowy?: string
            miejscowosc?: string
        }
    }): Promise<void> {
        // 1. Przejście z kroku rezerwacji na formularz adresowy
        await this.kliknijDalej()
        await this.contactFirstNameInput.waitFor({ state: 'visible', timeout: 10000 })

        const MAX_ATTEMPTS = 3

        for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
            // 2. Każdą próbę zaczynamy od pewnego wypełnienia formularza
            await this.wypelnijFormularzAdresowy(daneAdresowe)

            // 3. Wysyłamy formularz
            await this.wyslijFormularzAdresowy()

            // 4. Jeśli jesteśmy na potwierdzeniu – sukces
            if (await this.sprawdzCzyNaStroniePotwierdzeniaRezerwacji()) {
                return
            }

            // 5. Nadal na /dane-adresowe – sprawdzamy, czy jest globalny komunikat walidacji
            const hasGlobalError = await this.page
                .getByText('Wypełnij poprawnie podświetlone pola.')
                .isVisible()
                .catch(() => false)

            if (!hasGlobalError) {
                // brak globalnego komunikatu – dajmy jeszcze chwilę na redirect
                try {
                    await this.page.waitForURL(/potwierdzenie/, { timeout: 3000 })
                    return
                } catch {
                    // nic, lecimy dalej
                }
            }

            // jeśli to nie była ostatnia próba, loop jeszcze raz – ponownie wypełnimy formularz
            if (attempt === MAX_ATTEMPTS - 1) {
                // ostatnia próba – wyjdziemy z metody i test padnie na expect(toHaveURL(/potwierdzenie/))
                return
            }
        }
    }

    // ============ FORMULARZ REZERWACJI – FLOW KOMPLEKSOWY ============

    async wypelnijFormularzRezerwacji(dane: DaneRezerwacji): Promise<void> {
        if (dane.rodzajSzkolenia) {
            await this.wybierzRodzajSzkolenia(dane.rodzajSzkolenia)
        }

        if (dane.poziomSzkoly) {
            await this.wybierzPoziomSzkoly(dane.poziomSzkoly)
        }

        await this.wybierzMiejscowosc(dane.miejscowosc)
        await this.wypelnijDate(dane.data)
        await this.wypelnijGodzine(dane.godzina)
        await this.wypelnijLiczbeOsob(dane.liczbaOsob)

        if (dane.uwagi) {
            await this.dodajUwagi(dane.uwagi)
        }
    }

    async zarezerwujSzkolenie(dane: DaneRezerwacji): Promise<void> {
        await this.wypelnijFormularzRezerwacji(dane)
        await this.kliknijRezerwuje()
    }
}
