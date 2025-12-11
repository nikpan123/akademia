import { test, expect } from '../fixtures/akademiaFixtures'
import { getValidUserFromEnv, generateInvalidCredentials } from '../utils/auth'

test.describe('Akademia – logowanie przez Moje GWO', () => {
    test.beforeEach(async ({ akademiaLoginPage }) => {
        await akademiaLoginPage.otworzAkademie()
    })

    test('Poprawne logowanie', async ({ akademiaLoginPage }) => {
        const user = getValidUserFromEnv()
        await akademiaLoginPage.zalogujSieNaAkademie(user.login, user.password)
        await expect(akademiaLoginPage.page).toHaveURL(/akademia\.gwodev\.pl/)
    })

    test.describe('Błędne logowania', () => {
        for (const creds of generateInvalidCredentials()) {
            test(`Logowanie z błędnymi danymi: ${creds.login}`, async ({ akademiaLoginPage }) => {
                await akademiaLoginPage.kliknijZaloguj()
                await akademiaLoginPage.czekajNaStroneMojeGwo()
                await akademiaLoginPage.wypelnijFormularzLogowania(creds.login, creds.password)
                await akademiaLoginPage.kliknijZalogujSie()
                await akademiaLoginPage.sprawdzBladLogowania()
            })
        }
    })

    test('Przypomnienie hasła', async ({ akademiaLoginPage }) => {
        await akademiaLoginPage.kliknijZaloguj()
        await akademiaLoginPage.czekajNaStroneMojeGwo()
        await akademiaLoginPage.kliknijNiePamietamHasla()
        await expect(akademiaLoginPage.page).toHaveURL(/przypomnienie-hasla/)
    })

    test('Rejestracja', async ({ akademiaLoginPage }) => {
        await akademiaLoginPage.kliknijZaloguj()
        await akademiaLoginPage.czekajNaStroneMojeGwo()
        await akademiaLoginPage.kliknijNieMamKonta()
        await expect(akademiaLoginPage.page).toHaveURL(/rejestracja/)
    })
})
