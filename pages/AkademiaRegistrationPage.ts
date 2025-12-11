import { Page, Locator } from '@playwright/test'
import { BasePage } from './BasePage'
import { getRandomTeachingSubject } from '../utils/generators'
import { zaznaczLosowePoziomyNauczania, zaznaczLosowyCheckbox } from '../utils/formHelpers'

type RejestracjaWynik = 'success' | 'fail'

interface RejestracjaOpcje {
    email?: string
    password?: string
    rolaLocator?: Locator
    zaznaczPoziomy?: boolean
    subjectOverride?: string
    akceptujRegulamin?: boolean
    oczekiwanyWynik?: RejestracjaWynik
    wybierzPrzedmiot?: boolean
}

export class AkademiaRegistrationPage extends BasePage {
    // Lokatory na stronie rejestracji
    readonly registrationEmailInput: Locator
    readonly registrationPasswordInput: Locator
    readonly registrationTeacher: Locator
    readonly registrationStudent: Locator
    readonly registrationOther: Locator
    readonly registrationHeadTeacher: Locator
    readonly registrationParent: Locator
    readonly registrationAcceptRegulation: Locator
    readonly registrationButton: Locator
    readonly registrationSuccessMessage: Locator
    readonly registrationFailMessage: Locator

    // Formularz nauczyciela
    readonly registrationDropdown: Locator
    readonly registrationSchoolLevel: Locator
    readonly registrationSchoolLevels: Locator
    readonly registrationSimpleSchoolLevels: Locator

    constructor(page: Page) {
        super(page)

        // Formularz rejestracji
        this.registrationEmailInput = this.page.getByTestId('email').getByRole('textbox')
        this.registrationPasswordInput = this.page.getByTestId('password').getByRole('textbox')

        this.registrationTeacher = this.page.getByRole('checkbox', { name: 'nauczycielem' })
        this.registrationStudent = this.page.getByRole('checkbox', { name: 'uczniem' })
        this.registrationOther = this.page.getByRole('checkbox', { name: 'kimś innym' })
        this.registrationHeadTeacher = this.page.getByRole('checkbox', { name: 'dyrektorem' })
        this.registrationParent = this.page.getByRole('checkbox', { name: 'rodzicem' })

        this.registrationAcceptRegulation = this.page.getByRole('checkbox', {
            name: '* Akceptuję regulamin serwisu.',
        })

        this.registrationButton = this.page.getByTestId('submit')
        this.registrationSuccessMessage = this.page.getByTestId('successfullyRegisteredPanel')
        this.registrationFailMessage = this.page.getByTestId('errorPanel')

        // Formularz nauczyciela
        this.registrationDropdown = this.page.getByTestId('subject')
        this.registrationSimpleSchoolLevels = this.page.getByTestId('simpleSchoolLevel')
        this.registrationSchoolLevel = this.registrationSimpleSchoolLevels.first()
        this.registrationSchoolLevels = this.page.getByTestId('schoolLevel')
    }

    // ============ POMOCNICZE METODY ============

    async zaznaczLosowePoziomyNauczania(minCount: number = 1, maxCount: number = 3): Promise<void> {
        await zaznaczLosowePoziomyNauczania(this.registrationSchoolLevels, minCount, maxCount)
    }

    async zaznaczLosowyPoziomNauczania(): Promise<void> {
        await zaznaczLosowyCheckbox(this.registrationSimpleSchoolLevels)
    }

    private async przejdzDoRejestracji(): Promise<void> {
        // korzystamy z metod odziedziczonych z BasePage:
        await this.kliknijZaloguj()
        await this.czekajNaStroneMojeGwo()
        await this.kliknijNieMamKonta()
        // krótki wait na formularz rejestracji
        await this.registrationEmailInput.waitFor({ state: 'visible', timeout: 10_000 })
    }

    // ============ WSPÓLNA LOGIKA REJESTRACJI ============

    private async wykonajRejestracje(opcje: RejestracjaOpcje): Promise<void> {
        const {
            email,
            password,
            rolaLocator,
            zaznaczPoziomy = true,
            subjectOverride,
            akceptujRegulamin = true,
            oczekiwanyWynik = 'success',
            wybierzPrzedmiot = true,
        } = opcje

        await this.przejdzDoRejestracji()

        if (email) {
            await this.registrationEmailInput.fill(email)
        }
        if (password) {
            await this.registrationPasswordInput.fill(password)
        }

        if (rolaLocator) {
            await rolaLocator.check()
        }

        if (akceptujRegulamin) {
            await this.registrationAcceptRegulation.check()
        }

        // Czy dana rola wymaga wyboru przedmiotu?
        const requiresSubject = rolaLocator === this.registrationTeacher

        if (requiresSubject && wybierzPrzedmiot) {
            // poczekaj aż pole przedmiotu w ogóle pojawi się w DOM i będzie widoczne
            await this.registrationDropdown.waitFor({ state: 'visible', timeout: 10_000 })
            await this.registrationDropdown.click()

            const teachingSubject = subjectOverride || getRandomTeachingSubject()

            await this.page.getByRole('option', { name: teachingSubject, exact: true }).click()
        }

        // Zaznaczanie poziomów nauczania w zależności od roli
        if (zaznaczPoziomy) {
            if (rolaLocator === this.registrationStudent || rolaLocator === this.registrationParent) {
                // Uczeń / rodzic – może mieć kilka poziomów
                await this.zaznaczLosowePoziomyNauczania(1, 3)
            } else {
                // Nauczyciel / dyrektor / inne – pojedynczy poziom
                await this.zaznaczLosowyPoziomNauczania()
            }
        }

        await this.registrationButton.click()

        const oczekiwanyLocator = oczekiwanyWynik === 'success' ? this.registrationSuccessMessage : this.registrationFailMessage

        await oczekiwanyLocator.waitFor({ state: 'visible', timeout: 15_000 })
    }

    // ============ REJESTRACJA - UPROSZCZONE METODY ============

    async zarejestrujJakoNauczyciel(login: string, password: string, subject?: string): Promise<void> {
        await this.wykonajRejestracje({
            email: login,
            password,
            rolaLocator: this.registrationTeacher,
            zaznaczPoziomy: true,
            subjectOverride: subject,
            akceptujRegulamin: true,
            oczekiwanyWynik: 'success',
            wybierzPrzedmiot: true,
        })
    }

    async zarejestrujJakoUczeń(login: string, password: string): Promise<void> {
        await this.wykonajRejestracje({
            email: login,
            password,
            rolaLocator: this.registrationStudent,
            zaznaczPoziomy: true,
            akceptujRegulamin: true,
            oczekiwanyWynik: 'success',
        })
    }

    async zarejestrujJakoInny(login: string, password: string): Promise<void> {
        await this.wykonajRejestracje({
            email: login,
            password,
            rolaLocator: this.registrationOther,
            zaznaczPoziomy: false,
            akceptujRegulamin: true,
            oczekiwanyWynik: 'success',
        })
    }

    async zarejestrujJakoDyrektor(login: string, password: string): Promise<void> {
        await this.wykonajRejestracje({
            email: login,
            password,
            rolaLocator: this.registrationHeadTeacher,
            zaznaczPoziomy: true,
            akceptujRegulamin: true,
            oczekiwanyWynik: 'success',
        })
    }

    async zarejestrujJakoRodzic(login: string, password: string): Promise<void> {
        await this.wykonajRejestracje({
            email: login,
            password,
            rolaLocator: this.registrationParent,
            zaznaczPoziomy: true,
            akceptujRegulamin: true,
            oczekiwanyWynik: 'success',
        })
    }

    // ============ TESTY BŁĘDÓW ============

    async zarejestrujBezLoginu(password: string, subject?: string): Promise<void> {
        await this.wykonajRejestracje({
            password,
            rolaLocator: this.registrationTeacher,
            zaznaczPoziomy: true,
            subjectOverride: subject,
            akceptujRegulamin: true,
            oczekiwanyWynik: 'fail',
            wybierzPrzedmiot: true,
        })
    }

    async zarejestrujBezHasla(login: string, subject?: string): Promise<void> {
        await this.wykonajRejestracje({
            email: login,
            rolaLocator: this.registrationTeacher,
            zaznaczPoziomy: true,
            subjectOverride: subject,
            akceptujRegulamin: true,
            oczekiwanyWynik: 'fail',
            wybierzPrzedmiot: true,
        })
    }

    async zarejestrujBezFunkcji(login: string, password: string): Promise<void> {
        await this.wykonajRejestracje({
            email: login,
            password,
            rolaLocator: undefined,
            zaznaczPoziomy: false,
            akceptujRegulamin: true,
            oczekiwanyWynik: 'fail',
        })
    }

    async zarejestrujBezRegulaminu(login: string, password: string): Promise<void> {
        await this.wykonajRejestracje({
            email: login,
            password,
            rolaLocator: this.registrationOther,
            zaznaczPoziomy: false,
            akceptujRegulamin: false,
            oczekiwanyWynik: 'fail',
        })
    }

    async zarejestrujJakoNauczycielBezPrzedmiotu(login: string, password: string): Promise<void> {
        await this.wykonajRejestracje({
            email: login,
            password,
            rolaLocator: this.registrationTeacher,
            zaznaczPoziomy: true,
            akceptujRegulamin: true,
            oczekiwanyWynik: 'fail',
            wybierzPrzedmiot: false,
        })
    }

    async zarejestrujJakoNauczycielBezPoziomu(login: string, password: string): Promise<void> {
        await this.wykonajRejestracje({
            email: login,
            password,
            rolaLocator: this.registrationTeacher,
            zaznaczPoziomy: false,
            akceptujRegulamin: true,
            oczekiwanyWynik: 'fail',
            wybierzPrzedmiot: true,
        })
    }

    async zarejestrujJakoDyrektorBezPoziomu(login: string, password: string): Promise<void> {
        await this.wykonajRejestracje({
            email: login,
            password,
            rolaLocator: this.registrationHeadTeacher,
            zaznaczPoziomy: false,
            akceptujRegulamin: true,
            oczekiwanyWynik: 'fail',
            wybierzPrzedmiot: true,
        })
    }
}
