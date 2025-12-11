import { test, expect } from '../fixtures/akademiaFixtures'
import { rezerwacjaTestData } from '../testData/rezerwacja.data'

/**
 * Helper do generowania bazowych, poprawnych danych rezerwacji.
 * Dzięki temu w testach zmieniamy tylko to, co nas interesuje (np. liczbaOsob).
 */
const createBaseReservationData = () => ({
    miejscowosc: 'Warszawa',
    data: rezerwacjaTestData.generateFutureDate(30),
    godzina: '14:00',
    liczbaOsob: 25,
})

test.describe('Rezerwacja szkolenia - Formularze', () => {
    test.beforeEach(async ({ rezerwacjaSzkoleniaPage }) => {
        await rezerwacjaSzkoleniaPage.otworzStrone(rezerwacjaTestData.urlSzkolenia)
    })

    // ========== ISTNIEJĄCE TESTY (lekko dopieszczone) ==========

    test('Rezerwacja - podstawowe dane', async ({ rezerwacjaSzkoleniaPage }) => {
        await rezerwacjaSzkoleniaPage.zarezerwujSzkolenie(createBaseReservationData())

        await expect(rezerwacjaSzkoleniaPage.page).toHaveURL(/rezerwacja/, {
            timeout: 10000,
        })
    })

    // ========== WALIDACJA FORMULARZA REZERWACJI ==========

    test.describe('Walidacja - Formularz rezerwacji', () => {
        test('Wszystkie pola puste', async ({ rezerwacjaSzkoleniaPage }) => {
            await rezerwacjaSzkoleniaPage.kliknijRezerwuje()

            const expectedErrors = ['Wybierz miejscowość', 'Wybierz datę', 'Wybierz godzinę', 'Wpisz liczbę osób']

            for (const error of expectedErrors) {
                await expect(rezerwacjaSzkoleniaPage.page.getByText(error, { exact: true })).toBeVisible()
            }
        })

        test('Tylko miejscowość wypełniona', async ({ rezerwacjaSzkoleniaPage }) => {
            await rezerwacjaSzkoleniaPage.wybierzMiejscowosc('Warszawa')
            await rezerwacjaSzkoleniaPage.kliknijRezerwuje()

            await expect(rezerwacjaSzkoleniaPage.page.getByText('Wybierz datę')).toBeVisible()
            await expect(rezerwacjaSzkoleniaPage.page.getByText('Wybierz godzinę')).toBeVisible()
        })

        test('Data w przeszłości', async ({ rezerwacjaSzkoleniaPage }) => {
            await rezerwacjaSzkoleniaPage.zarezerwujSzkolenie({
                miejscowosc: 'Warszawa',
                data: rezerwacjaTestData.generatePastDate(1),
                godzina: '14:00',
                liczbaOsob: 25,
            })

            await expect(rezerwacjaSzkoleniaPage.page.getByText('Data szkolenia nie może być przeszła.')).toBeVisible()
        })

        test('Data dzisiaj - powinna być akceptowana', async ({ rezerwacjaSzkoleniaPage }) => {
            const today = new Date().toISOString().split('T')[0]

            await rezerwacjaSzkoleniaPage.zarezerwujSzkolenie({
                miejscowosc: 'Warszawa',
                data: today,
                godzina: '14:00',
                liczbaOsob: 25,
            })

            await expect(rezerwacjaSzkoleniaPage.page).toHaveURL(/rezerwacja/)
        })

        test('Liczba osób - wartość ujemna', async ({ rezerwacjaSzkoleniaPage }) => {
            await rezerwacjaSzkoleniaPage.wypelnijFormularzRezerwacji({
                ...createBaseReservationData(),
                liczbaOsob: -5,
            })

            await rezerwacjaSzkoleniaPage.kliknijRezerwuje()

            await expect(rezerwacjaSzkoleniaPage.page.getByText(/Wpisz liczbę osób/)).toBeVisible()
        })

        test('Liczba osób - zero', async ({ rezerwacjaSzkoleniaPage }) => {
            // Wypełniamy poprawnie wszystkie wymagane pola, oprócz liczby osób = 0
            await rezerwacjaSzkoleniaPage.wypelnijFormularzRezerwacji({
                ...createBaseReservationData(),
                liczbaOsob: 0,
            })

            await rezerwacjaSzkoleniaPage.kliknijRezerwuje()

            await expect(rezerwacjaSzkoleniaPage.page.getByText(/Wpisz liczbę osób/)).toBeVisible()
        })

        // ===== NOWE TESTY WALIDACYJNE =====

        test('Brak liczby osób przy poprawnych pozostałych polach', async ({ rezerwacjaSzkoleniaPage }) => {
            const base = createBaseReservationData()

            await rezerwacjaSzkoleniaPage.wypelnijFormularzRezerwacji({
                ...base,
                liczbaOsob: NaN as unknown as number, // nie wypełniamy pola
            })
            // nadpisz liczbę osób na pustą wartość
            await rezerwacjaSzkoleniaPage.wypelnijLiczbeOsob('')

            await rezerwacjaSzkoleniaPage.kliknijRezerwuje()

            await expect(rezerwacjaSzkoleniaPage.page.getByText('Wpisz liczbę osób', { exact: false })).toBeVisible()
        })
    })

    // ========== WALIDACJA FORMULARZA ADRESOWEGO ==========

    test.describe('Walidacja - Formularz adresowy', () => {
        test.beforeEach(async ({ rezerwacjaSzkoleniaPage }) => {
            await rezerwacjaSzkoleniaPage.zarezerwujSzkolenie(createBaseReservationData())

            await rezerwacjaSzkoleniaPage.kliknijDalej()

            // Upewniamy się, że jesteśmy na formularzu adresowym
            await rezerwacjaSzkoleniaPage.contactFirstNameInput.waitFor({
                state: 'visible',
                timeout: 10000,
            })
        })

        test('Wszystkie pola puste', async ({ rezerwacjaSzkoleniaPage }) => {
            await rezerwacjaSzkoleniaPage.wyslijFormularzAdresowy()

            const invalidFields = await rezerwacjaSzkoleniaPage.page.locator(':invalid').count()
            expect(invalidFields).toBeGreaterThan(0)
        })

        test('Niepoprawny email', async ({ rezerwacjaSzkoleniaPage }) => {
            await rezerwacjaSzkoleniaPage.wypelnijDaneKontaktowe({
                imie: 'Jan',
                nazwisko: 'Kowalski',
                email: 'niepoprawny-email',
                telefon: '123456789',
            })

            await rezerwacjaSzkoleniaPage.wyslijFormularzAdresowy()

            const emailInvalid = await rezerwacjaSzkoleniaPage.contactEmailInput.evaluate((el: HTMLInputElement) => !el.validity.valid)
            expect(emailInvalid).toBe(true)
        })

        test('Niepoprawny NIP - za krótki', async ({ rezerwacjaSzkoleniaPage }) => {
            await rezerwacjaSzkoleniaPage.billingNipInput.fill('123')
            await rezerwacjaSzkoleniaPage.wyslijFormularzAdresowy()

            await expect(rezerwacjaSzkoleniaPage.page.getByText(/Wpisany numer NIP nie jest prawidłowy./)).toBeVisible()
        })

        test('Niepoprawny kod pocztowy', async ({ rezerwacjaSzkoleniaPage }) => {
            await rezerwacjaSzkoleniaPage.billingPostcodeInput.fill('123')
            await rezerwacjaSzkoleniaPage.wyslijFormularzAdresowy()

            await expect(rezerwacjaSzkoleniaPage.page.getByText(/Wpisany kod pocztowy nie jest prawidłowy./)).toBeVisible()
        })

        test('Płatnik - odznacz "takie same" i nie wypełnij pól', async ({ rezerwacjaSzkoleniaPage }) => {
            await rezerwacjaSzkoleniaPage.wypelnijDanePlatnika({
                sameAsBilling: false,
            })

            await rezerwacjaSzkoleniaPage.wyslijFormularzAdresowy()

            const payerInvalidFields = await rezerwacjaSzkoleniaPage.page.locator('#reservation_cart_address_payersAddress_0_company:invalid').count()
            expect(payerInvalidFields).toBeGreaterThan(0)
        })
    })

    // ========== FUNKCJONALNOŚĆ ==========

    test.describe('Funkcjonalność', () => {
        test('Uwagi - licznik znaków max 300', async ({ rezerwacjaSzkoleniaPage }) => {
            await rezerwacjaSzkoleniaPage.commentCheckbox.check()
            await rezerwacjaSzkoleniaPage.messageArea.waitFor({
                state: 'visible',
                timeout: 5000,
            })

            const longText = 'A'.repeat(350) // Więcej niż max
            await rezerwacjaSzkoleniaPage.messageTextarea.fill(longText)

            const actualValue = await rezerwacjaSzkoleniaPage.messageTextarea.inputValue()
            expect(actualValue.length).toBeLessThanOrEqual(300)

            const counterText = await rezerwacjaSzkoleniaPage.pobierzLicznikZnakow()
            const counterNumber = parseInt(counterText, 10)
            if (!Number.isNaN(counterNumber)) {
                expect(counterNumber).toBeLessThanOrEqual(300)
            }
        })

        // NOWY: test helpera sprawdzCzyMiejscowoscWybrana
        test('Miejscowość - helper sprawdzCzyMiejscowoscWybrana zwraca true po wyborze', async ({ rezerwacjaSzkoleniaPage }) => {
            await rezerwacjaSzkoleniaPage.wybierzMiejscowosc('Warszawa')

            const isSelected = await rezerwacjaSzkoleniaPage.sprawdzCzyMiejscowoscWybrana()
            expect(isSelected).toBe(true)
        })

        test('Nawigacja - powrót do listy szkoleń', async ({ rezerwacjaSzkoleniaPage }) => {
            await rezerwacjaSzkoleniaPage.zarezerwujSzkolenie(createBaseReservationData())

            await expect(rezerwacjaSzkoleniaPage.page).toHaveURL(/rezerwacja/)
            await rezerwacjaSzkoleniaPage.kliknijPowrotDoListySzkolen()

            await expect(rezerwacjaSzkoleniaPage.page).toHaveURL(/szkolenia-dla-rad-pedagogicznych/)
        })

        test('Nawigacja - powrót do rezerwacji', async ({ rezerwacjaSzkoleniaPage }) => {
            await rezerwacjaSzkoleniaPage.zarezerwujSzkolenie(createBaseReservationData())

            await rezerwacjaSzkoleniaPage.kliknijDalej()
            await rezerwacjaSzkoleniaPage.kliknijPowrotDoRezerwacji()

            await expect(rezerwacjaSzkoleniaPage.page).toHaveURL(/rezerwacja/)
        })
    })

    // ========== PEŁNY FLOW REZERWACJI ==========

    test.describe('Pełny flow rezerwacji', () => {
        test('Rezerwacja bez zwolnienia z VAT', async ({ rezerwacjaSzkoleniaPage }) => {
            await rezerwacjaSzkoleniaPage.zarezerwujSzkolenie(createBaseReservationData())

            await rezerwacjaSzkoleniaPage.zakonczRezerwacje({
                kontakt: rezerwacjaTestData.daneKontaktowe,
                faktura: {
                    ...rezerwacjaTestData.daneFaktury,
                    zwolnienieVat: false,
                },
                platnik: {
                    sameAsBilling: true,
                },
            })

            await rezerwacjaSzkoleniaPage.page.waitForLoadState('networkidle')
            await expect(rezerwacjaSzkoleniaPage.page).toHaveURL(/potwierdzenie/, { timeout: 15000 })
        })

        test('Rezerwacja - płatnik z innymi danymi', async ({ rezerwacjaSzkoleniaPage }) => {
            await rezerwacjaSzkoleniaPage.zarezerwujSzkolenie(createBaseReservationData())

            await rezerwacjaSzkoleniaPage.zakonczRezerwacje({
                kontakt: rezerwacjaTestData.daneKontaktowe,
                faktura: rezerwacjaTestData.daneFaktury,
                platnik: {
                    sameAsBilling: false,
                    nazwa: 'Inna Firma Sp. z o.o.',
                    ulica: 'Inna',
                    nrBudynku: '99',
                    kodPocztowy: '00-999',
                    miejscowosc: 'Gdańsk',
                },
            })

            await expect(rezerwacjaSzkoleniaPage.page).toHaveURL(/potwierdzenie/, { timeout: 7500 })
        })

        test('Weryfikacja numeru rezerwacji', async ({ rezerwacjaSzkoleniaPage }) => {
            await rezerwacjaSzkoleniaPage.zarezerwujSzkolenie(createBaseReservationData())

            await rezerwacjaSzkoleniaPage.zakonczRezerwacje({
                kontakt: rezerwacjaTestData.daneKontaktowe,
                faktura: rezerwacjaTestData.daneFaktury,
                platnik: { sameAsBilling: true },
            })

            await expect(rezerwacjaSzkoleniaPage.page).toHaveURL(/potwierdzenie/)

            const numerZUrl = await rezerwacjaSzkoleniaPage.pobierzNumerRezerwacji()
            const numerZKomunikatu = await rezerwacjaSzkoleniaPage.pobierzNumerRezerwacjiZKomunikatu()

            expect(numerZUrl).toBe(numerZKomunikatu)
            expect(numerZUrl).not.toBe('')
        })
    })
})
