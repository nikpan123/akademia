import { test, expect } from '../fixtures/akademiaFixtures'
import { generateRandomEmail, generateSecurePassword } from '../utils/generators'
import { AkademiaRegistrationPage } from '../pages/AkademiaRegistrationPage'

type RoleScenario = {
    name: string
    method: (page: AkademiaRegistrationPage, login: string, password: string) => Promise<void>
}

type NegativeScenario = {
    name: string
    expected: string
    action: (page: AkademiaRegistrationPage, login: string, password: string) => Promise<void>
}

test.describe('Akademia - rejestracja', () => {
    test.beforeEach(async ({ akademiaRegistrationPage }) => {
        await akademiaRegistrationPage.otworzAkademie()
    })

    // ========== POZYTYWNE SCENARIUSZE ==========

    const roles: RoleScenario[] = [
        {
            name: 'nauczyciel',
            method: (page, login, password) => page.zarejestrujJakoNauczyciel(login, password),
        },
        {
            name: 'uczeń',
            method: (page, login, password) => page.zarejestrujJakoUczeń(login, password),
        },
        {
            name: 'inny',
            method: (page, login, password) => page.zarejestrujJakoInny(login, password),
        },
        {
            name: 'dyrektor',
            method: (page, login, password) => page.zarejestrujJakoDyrektor(login, password),
        },
        {
            name: 'rodzic',
            method: (page, login, password) => page.zarejestrujJakoRodzic(login, password),
        },
    ]

    roles.forEach(({ name, method }) => {
        test(`Rejestracja jako ${name}`, async ({ akademiaRegistrationPage }) => {
            const randomLogin = generateRandomEmail()
            const randomPassword = generateSecurePassword(10)

            await method(akademiaRegistrationPage, randomLogin, randomPassword)

            const expectedMessage = `Konto zostało utworzone. Przeczytaj wiadomość z linkiem aktywacyjnym, która została wysłana pod adresem: ${randomLogin}`

            await expect(akademiaRegistrationPage.registrationSuccessMessage).toHaveText(expectedMessage, { timeout: 10_000 })
        })
    })

    // ========== NEGATYWNE SCENARIUSZE ==========

    const negativeScenarios: NegativeScenario[] = [
        {
            name: 'bez loginu',
            expected: 'To pole jest wymagane.',
            action: async (page, _login, password) => {
                await page.zarejestrujBezLoginu(password)
            },
        },
        {
            name: 'bez hasła',
            expected: 'To pole jest wymagane.',
            action: async (page, login, _password) => {
                await page.zarejestrujBezHasla(login)
            },
        },
        {
            name: 'bez funkcji',
            expected: 'Wymagane jest określenie co najmniej jednej funkcji.',
            action: async (page, login, password) => {
                await page.zarejestrujBezFunkcji(login, password)
            },
        },
        {
            name: 'bez regulaminu',
            expected: 'To pole jest wymagane.',
            action: async (page, login, password) => {
                await page.zarejestrujBezRegulaminu(login, password)
            },
        },
        {
            name: 'nauczyciel bez przedmiotu',
            expected: 'Wybór przedmiotu jest wymagany.',
            action: async (page, login, password) => {
                await page.zarejestrujJakoNauczycielBezPrzedmiotu(login, password)
            },
        },
        {
            name: 'nauczyciel bez poziomu',
            expected: 'Określenie poziomu jest wymagane.',
            action: async (page, login, password) => {
                await page.zarejestrujJakoNauczycielBezPoziomu(login, password)
            },
        },
        {
            name: 'dyrektor bez poziomu',
            expected: 'Określenie poziomu jest wymagane.',
            action: async (page, login, password) => {
                await page.zarejestrujJakoDyrektorBezPoziomu(login, password)
            },
        },
    ]

    negativeScenarios.forEach(({ name, expected, action }) => {
        test(`Rejestracja ${name} - błąd walidacji`, async ({ akademiaRegistrationPage }) => {
            const randomLogin = generateRandomEmail()
            const randomPassword = generateSecurePassword(10)

            await action(akademiaRegistrationPage, randomLogin, randomPassword)

            await expect(akademiaRegistrationPage.registrationFailMessage).toHaveText(expected, {
                timeout: 10_000,
            })
        })
    })
})
