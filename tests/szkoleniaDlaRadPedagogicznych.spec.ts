import { test, expect } from '../fixtures/akademiaFixtures'
import { akademiaTestData } from '../testData/akademia.data'

test.describe('Szkolenia dla rad pedagogicznych', () => {
    test.beforeEach(async ({ szkoleniaDlaRadPedagogicznychPage: pageObj }) => {
        await pageObj.otworzSzkoleniaDlaRadPedagogicznych()

        // URL strony listy szkoleń
        await expect(pageObj.page).toHaveURL(/\/szkolenia-dla-rad-pedagogicznych$/)

        // Nagłówek strony
        await expect(pageObj.header).toBeVisible()
        await expect(pageObj.header).toHaveText(akademiaTestData.naglowekStronySzkoleniaDlaRadPedagogicznych)
    })

    test.describe('Nawigacja', () => {
        test('Kontakt', async ({ szkoleniaDlaRadPedagogicznychPage: pageObj }) => {
            await pageObj.przejdzNaKontakt()

            // Asercje
            await expect(pageObj.page).toHaveURL(/\/kontakt(\/.*)?$/)
        })

        test('Widoczność filtrów, buttonów', async ({ szkoleniaDlaRadPedagogicznychPage: pageObj }) => {
            // Asercje
            await expect(pageObj.subjectFilter).toBeVisible()
            await expect(pageObj.levelFilter).toBeVisible()
            await expect(pageObj.topicFilter).toBeVisible()
            await expect(pageObj.typeFilter).toBeVisible()
            await expect(pageObj.otherFilter).toBeVisible()
            await expect(pageObj.clearButton).toBeVisible()
            await expect(pageObj.changeViewButton).toBeVisible()
        })

        test('Szczegóły szkolenia dla rad - nawigacja do szczegółów', async ({ szkoleniaDlaRadPedagogicznychPage: pageObj }) => {
            const nazwaSzkolenia = await pageObj.otworzLosoweSzkolenieDlaRad()
            expect(nazwaSzkolenia).toBeTruthy()
            console.log(`Pobrana nazwa szkolenia: ${nazwaSzkolenia}`)

            // Asercje
            const tytulNaStronie = pageObj.page.getByRole('heading', { level: 1 })
            await expect(tytulNaStronie).toContainText(nazwaSzkolenia)
        })
    })
})
