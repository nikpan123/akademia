import { test, expect } from '../fixtures/akademiaFixtures'
import { KontaktPage } from '../pages/KontaktPage'

/**
 * Helper: bazowy zestaw poprawnych danych do formularza kontaktowego.
 */
const baseFormData = {
    imieNazwisko: 'Jan Kowalski',
    powiat: 'Warszawa',
    email: 'jan.kowalski@example.com',
    telefon: '123456789',
    poziomNauczania: 'primary-school',
    funkcjaWSzkole: 'director',
    typSzkolenia: 'paid-course',
    temat: 'Pytanie o szkolenie',
    tresc: 'Chciałbym dowiedzieć się więcej o dostępnych szkoleniach dla nauczycieli.',
    zaznaczKontaktTelefonczny: false as boolean | undefined,
}

/**
 * Helper: wypełnij formularz poprawnymi danymi,
 * z możliwością nadpisania wybranych pól.
 */
async function wypelnijFormularzZPoprawnymiDanymi(formularz: KontaktPage, overrides: Partial<typeof baseFormData> = {}) {
    const dane = { ...baseFormData, ...overrides }
    await formularz.wypelnijFormularzKontaktowy(dane)
    return dane
}

/**
 * Helper: pobierz locator błędu walidacji dla pola na podstawie tekstu labela.
 * Przykład HTML (dla imienia i nazwiska):
 *
 * <div class="cart-text-input --userName validation-error">
 *   <label for="contact_form_fullName" class="required">Imię i nazwisko:</label>
 *   <ul><li>Wpisz imię i nazwisko</li></ul>
 *   <input ...>
 * </div>
 */
function getFieldErrorLocator(formularz: KontaktPage, labelText: string) {
    return formularz.page.locator('label').filter({ hasText: labelText }).locator('..').locator('ul li')
}

test.describe('Formularz Kontaktowy', () => {
    test.beforeEach(async ({ kontaktPage }) => {
        await kontaktPage.otworzKontakt()
    })

    // ========== SCENARIUSZE POZYTYWNE ==========

    test.describe('Scenariusze pozytywne', () => {
        test('wypełnij i wyślij formularz kontaktowy - pełne dane', async ({ kontaktPage }) => {
            const formularz = kontaktPage

            await wypelnijFormularzZPoprawnymiDanymi(formularz)

            // Powiat faktycznie wybrany (nie puste i nie placeholder)
            await expect.poll(() => formularz.sprawdzCzyPowiatWybrany()).toBeTruthy()

            // Licznik znaków – sprawdzamy, że pokazuje jakąś liczbę
            const licznik = await formularz.pobierzLicznikZnakow()
            expect(licznik).toMatch(/\d+/)

            await formularz.wyslijFormularz()

            await expect(formularz.page).toHaveURL(/potwierdzenie/)

            await expect(formularz.successMessage).toBeVisible()
            await expect(formularz.successMessage).toContainText('Dziękujemy za wysłanie wiadomości.')

            await expect(formularz.successContactMessage).toBeVisible()
            await expect(formularz.successContactMessage).toContainText('Wkrótce skontaktujemy się z Tobą poprzez podany adres e-mail.')

            await expect(formularz.returnToHomeLink).toBeVisible()
            await expect(formularz.returnToHomeLink).toHaveAttribute('href', '/')

            await formularz.kliknijPowrotDoStronyGlownej()

            await expect(formularz.page).toHaveURL(new RegExp(`${formularz.env.akademia}/?$`))

            await expect.poll(() => formularz.sprawdzCzyPrzekierowanoNaStroneGlowna()).toBeTruthy()
        })

        test('wypełnij formularz z opcjonalnymi polami - bez telefonu i funkcji w szkole', async ({ kontaktPage }) => {
            const formularz = kontaktPage

            const daneCzesciowe = {
                imieNazwisko: 'Anna Nowak',
                powiat: 'Kraków',
                email: 'anna.nowak@example.com',
                // telefon pominięty
                poziomNauczania: 'high-school',
                // funkcjaWSzkole pominięta
                typSzkolenia: 'e-learning',
                temat: 'Zapytanie o kurs online',
                tresc: 'Krótka wiadomość testowa.',
                zaznaczKontaktTelefonczny: true,
            }

            await formularz.wypelnijFormularzKontaktowy(daneCzesciowe)

            // Pola opcjonalne puste
            await expect(formularz.phoneInput).toHaveValue('')
            await expect(formularz.schoolFunctionSelect).toHaveValue('')

            // Pola obowiązkowe poprawnie wypełnione
            await expect(formularz.emailInput).toHaveValue(daneCzesciowe.email)
            await expect(formularz.messageTextarea).toHaveValue(daneCzesciowe.tresc)

            // nie wysyłamy formularza – tylko walidujemy stan
        })
    })

    // ========== WALIDACJA WYMAGANYCH PÓL ==========

    test.describe('Walidacja wymaganych pól', () => {
        test('błąd – wysłanie zupełnie pustego formularza', async ({ kontaktPage }) => {
            const formularz = kontaktPage

            await formularz.akceptujCookies()
            await formularz.wyslijFormularz()

            await expect(formularz.errorAlert).toBeVisible()
        })

        test('błąd – brak imienia i nazwiska', async ({ kontaktPage }) => {
            const formularz = kontaktPage

            await wypelnijFormularzZPoprawnymiDanymi(formularz, {
                imieNazwisko: '',
            })
            await formularz.wyslijFormularz()

            const errorLocator = getFieldErrorLocator(formularz, 'Imię i nazwisko:')

            await expect(errorLocator).toBeVisible()
            await expect(errorLocator).toHaveText('Wpisz imię i nazwisko')
        })

        test('błąd – brak powiatu', async ({ kontaktPage }) => {
            const formularz = kontaktPage

            await wypelnijFormularzZPoprawnymiDanymi(formularz, {
                powiat: '',
            })
            await formularz.wyslijFormularz()

            const errorLocator = getFieldErrorLocator(formularz, 'Powiat')

            await expect(errorLocator).toBeVisible()
            await expect(errorLocator).toHaveText('Wybierz powiat')
        })

        test('błąd – brak poziomu nauczania', async ({ kontaktPage }) => {
            const formularz = kontaktPage

            await wypelnijFormularzZPoprawnymiDanymi(formularz, {
                poziomNauczania: '',
            })
            await formularz.wyslijFormularz()

            const errorLocator = getFieldErrorLocator(formularz, 'Poziom nauczania:')

            await expect(errorLocator).toBeVisible()
            await expect(errorLocator).toHaveText('Wybierz poziom nauczania')
        })

        test('błąd – brak typu szkolenia', async ({ kontaktPage }) => {
            const formularz = kontaktPage

            // 1) Cookies – żeby nic nie zasłaniało formularza
            await formularz.akceptujCookies()

            // 2) Wypełniamy wszystkie wymagane pola z wyjątkiem typu szkolenia
            await formularz.wybierzPowiat(baseFormData.powiat)
            await formularz.wypelnijImieNazwisko(baseFormData.imieNazwisko)
            await formularz.wypelnijEmail(baseFormData.email)
            await formularz.wypelnijTelefon(baseFormData.telefon)
            await formularz.wybierzPoziomNauczania(baseFormData.poziomNauczania)
            // UWAGA: NIE wybieramy typu szkolenia
            await formularz.wypelnijTemat(baseFormData.temat)
            await formularz.wypelnijTresc(baseFormData.tresc)

            // 3) Nie klikamy żadnych zgód RODO – w tym scenariuszu interesuje nas
            // tylko walidacja "Typ szkolenia", a .rodo-block i tak się nie pojawi.

            await formularz.wyslijFormularz()

            // 4) Walidacja błędu przy polu "Typ szkolenia"
            const errorLocator = getFieldErrorLocator(formularz, 'Typ szkolenia:')

            await expect(errorLocator).toBeVisible()
            await expect(errorLocator).toHaveText('Wybierz typ szkolenia')
        })

        test('błąd – brak tematu wiadomości', async ({ kontaktPage }) => {
            const formularz = kontaktPage

            await wypelnijFormularzZPoprawnymiDanymi(formularz, {
                temat: '',
            })
            await formularz.wyslijFormularz()

            const errorLocator = getFieldErrorLocator(formularz, 'Temat wiadomości:')

            await expect(errorLocator).toBeVisible()
            await expect(errorLocator).toHaveText('Wpisz temat wiadomości')
        })

        test('błąd – brak treści wiadomości', async ({ kontaktPage }) => {
            const formularz = kontaktPage

            await wypelnijFormularzZPoprawnymiDanymi(formularz, {
                tresc: '',
            })
            await formularz.wyslijFormularz()

            const errorLocator = getFieldErrorLocator(formularz, 'Treść:')

            await expect(errorLocator).toBeVisible()
            await expect(errorLocator).toHaveText('Podaj treść.')
        })
    })

    // ========== WALIDACJA FORMATÓW I TREŚCI ==========

    test.describe('Walidacja formatów i treści', () => {
        test('błąd – niepoprawny email', async ({ kontaktPage }) => {
            const formularz = kontaktPage

            await wypelnijFormularzZPoprawnymiDanymi(formularz, {
                email: 'zly-email-bez-małpy',
            })
            await formularz.wyslijFormularz()

            const errorLocator = getFieldErrorLocator(formularz, 'E-mail:')

            await expect(errorLocator).toBeVisible()
            await expect(errorLocator).toHaveText('Wpisz poprawny adres e-mail.')
        })

        test('licznik treści aktualizuje się przy wpisywaniu wiadomości', async ({ kontaktPage }) => {
            const formularz = kontaktPage

            await formularz.akceptujCookies()

            await formularz.wypelnijTresc('ABC')
            const licznikPo3 = await formularz.pobierzLicznikZnakow()

            await formularz.wypelnijTresc('ABCDE')
            const licznikPo5 = await formularz.pobierzLicznikZnakow()

            const val3 = parseInt(licznikPo3, 10)
            const val5 = parseInt(licznikPo5, 10)

            // zakładamy, że licznik pokazuje realną liczbę znaków – powinna rosnąć
            expect(Number.isNaN(val3)).toBeFalsy()
            expect(Number.isNaN(val5)).toBeFalsy()
            expect(val5).toBeGreaterThan(val3)
        })

        test('formularz akceptuje specjalne znaki w treści', async ({ kontaktPage }) => {
            const formularz = kontaktPage

            await wypelnijFormularzZPoprawnymiDanymi(formularz, {
                temat: 'Test <b>XSS</b>',
                tresc: '<script>alert("xss")</script> & © 😈',
            })

            await formularz.wyslijFormularz()

            // Jeżeli backend przyjmuje takie znaki – oczekujemy success
            await expect(formularz.successMessage).toBeVisible()
        })
    })

    // ========== ZGODY RODO ==========

    test.describe('Zgody RODO', () => {
        test('błąd – brak zgody na przetwarzanie danych', async ({ kontaktPage }) => {
            const formularz = kontaktPage

            // Ręcznie wypełniamy formularz, żeby NIE wywoływać zaznaczania zgód
            await formularz.akceptujCookies()
            await formularz.wybierzPowiat(baseFormData.powiat)
            await formularz.wypelnijImieNazwisko(baseFormData.imieNazwisko)
            await formularz.wypelnijEmail(baseFormData.email)
            await formularz.wypelnijTelefon(baseFormData.telefon)
            await formularz.wybierzPoziomNauczania(baseFormData.poziomNauczania)
            await formularz.wybierzTypSzkolenia(baseFormData.typSzkolenia)
            await formularz.wypelnijTemat(baseFormData.temat)
            await formularz.wypelnijTresc(baseFormData.tresc)

            // NIE zaznaczamy zgód RODO
            await formularz.wyslijFormularz()

            await expect(formularz.errorAlert).toBeVisible()
            await expect(formularz.errorAlert).toContainText('Wypełnij poprawnie podświetlone pola.')
        })
    })

    // ========== UI / SMOKE TEST ==========

    test.describe('UI i elementy formularza', () => {
        test('kluczowe elementy formularza są widoczne', async ({ kontaktPage }) => {
            const formularz = kontaktPage

            await expect(formularz.fullNameInput).toBeVisible()
            await expect(formularz.emailInput).toBeVisible()
            await expect(formularz.messageTextarea).toBeVisible()
            await expect(formularz.submitButton).toBeVisible()
            await expect(formularz.placeTomSelectControl).toBeVisible()
        })
    })
})
