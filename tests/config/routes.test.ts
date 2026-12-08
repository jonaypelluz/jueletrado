/**
 * @jest-environment node
 */
import { isEsOnly, otherLanguageHref, pagePath, routesOf } from '@config/routes';

const ES_ONLY_IDS = ['accentFixer', 'syllableSplitter'];
const PAIRED_IDS = Object.keys(routesOf('es')).filter((id) => !isEsOnly(id));

describe('otherLanguageHref', () => {
    it('splits the route tables into 17 paired pages and the 2 es-only games', () => {
        expect(PAIRED_IDS).toHaveLength(17);
        expect(Object.keys(routesOf('es')).filter(isEsOnly).sort()).toEqual(ES_ONLY_IDS.sort());
    });

    it.each(PAIRED_IDS)('links %s from es to its en page and back', (id) => {
        expect(otherLanguageHref(pagePath(id, 'es'))).toEqual({ locale: 'en', href: pagePath(id, 'en') });
        expect(otherLanguageHref(pagePath(id, 'en'))).toEqual({ locale: 'es', href: pagePath(id, 'es') });
    });

    it.each(ES_ONLY_IDS)('links the es-only game %s to the en games index', (id) => {
        expect(otherLanguageHref(pagePath(id, 'es'))).toEqual({ locale: 'en', href: '/en/games/' });
    });

    it('normalises pathnames without a trailing slash', () => {
        expect(otherLanguageHref('/en')).toEqual({ locale: 'es', href: '/' });
        expect(otherLanguageHref('/juegos/crucigramas')).toEqual({
            locale: 'en',
            href: '/en/games/crossword-puzzles/',
        });
    });

    it('falls back to the other language home for unknown pathnames', () => {
        expect(otherLanguageHref('/nope/')).toEqual({ locale: 'en', href: '/en/' });
        expect(otherLanguageHref('/en/nope/')).toEqual({ locale: 'es', href: '/' });
    });
});
