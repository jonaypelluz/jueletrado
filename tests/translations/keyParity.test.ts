import { GeneralTranslations } from '@config/translations/General';
import { GameLocales, GamesRoutes } from '@config/gamesRoutes';
import { LegalContent } from '@config/translations/Legal';
import { GAME_COPIES } from '../fixtures/gameCopies';

const LOCALES = ['es', 'en'] as const;

// ES-only games keep an en route entry for key parity, but it points at the
// ES page (unreachable via the EN UI), so it's exempt from the /en/ prefix check.
const esOnlyGameIds = Object.entries(GameLocales)
    .filter(([, locales]) => !locales.includes('en'))
    .map(([id]) => id);

describe('Translation key parity', () => {
    describe('GeneralTranslations', () => {
        test('es and en have the same keys', () => {
            const enKeys = Object.keys(GeneralTranslations.en).sort();
            const esKeys = Object.keys(GeneralTranslations.es).sort();
            expect(enKeys).toEqual(esKeys);
        });

        test.each(Object.keys(GeneralTranslations.en))(
            'key "%s" has non-empty value in both locales',
            (key) => {
                expect(GeneralTranslations.en[key]).toBeTruthy();
                expect(GeneralTranslations.es[key]).toBeTruthy();
            },
        );
    });

    describe('GamesRoutes', () => {
        test('es and en expose the same game IDs', () => {
            const enKeys = Object.keys(GamesRoutes.en).sort();
            const esKeys = Object.keys(GamesRoutes.es).sort();
            expect(enKeys).toEqual(esKeys);
        });

        test('all game route values are non-empty strings', () => {
            LOCALES.forEach((locale) => {
                Object.values(GamesRoutes[locale]).forEach((route) => {
                    expect(typeof route).toBe('string');
                    expect(route.length).toBeGreaterThan(0);
                });
            });
        });

        test('es routes do not contain /en/', () => {
            Object.values(GamesRoutes.es).forEach((route) => {
                expect(route).not.toMatch(/^\/en\//);
            });
        });

        test('en routes all start with /en/ (except ES-only games)', () => {
            Object.entries(GamesRoutes.en).forEach(([id, route]) => {
                if (esOnlyGameIds.includes(id)) return;
                expect(route).toMatch(/^\/en\//);
            });
        });
    });

    describe.each(Object.values(GAME_COPIES))('game copy $id', (copy) => {
        test('es and en gameRules have the same keys', () => {
            expect(Object.keys(copy.gameRules.en).sort()).toEqual(Object.keys(copy.gameRules.es).sort());
        });
    });

    describe('LegalContent', () => {
        test('es and en have the same keys', () => {
            const enKeys = Object.keys(LegalContent.en).sort();
            const esKeys = Object.keys(LegalContent.es).sort();
            expect(enKeys).toEqual(esKeys);
        });
    });

    describe('All locales present', () => {
        test('GeneralTranslations has es and en', () => {
            expect(GeneralTranslations).toHaveProperty('es');
            expect(GeneralTranslations).toHaveProperty('en');
        });

        test('GamesRoutes has es and en', () => {
            expect(GamesRoutes).toHaveProperty('es');
            expect(GamesRoutes).toHaveProperty('en');
        });
    });
});
