/**
 * @jest-environment node
 */
import sitemap from '@/app/sitemap';

const SITE = 'https://jueletrado.com';
const ES_ONLY_URLS = [`${SITE}/juegos/corregidor-de-acentos/`, `${SITE}/juegos/separador-de-silabas/`];

const entries = sitemap();
const urls = entries.map((entry) => entry.url);
const languagesOf = (url: string) => entries.find((entry) => entry.url === url)?.alternates?.languages;
const enUrls = urls.filter((url) => url.startsWith(`${SITE}/en/`));

describe('sitemap', () => {
    it('lists 36 unique absolute urls with a single trailing slash', () => {
        expect(new Set(urls).size).toBe(36);
        expect(urls).toHaveLength(36);
        urls.forEach((url) => expect(url).toMatch(/^https:\/\/jueletrado\.com\/([^/]+\/)*$/));
    });

    it('lists the punctuation pages at their new slugs, not the old ones', () => {
        expect(urls).toEqual(
            expect.arrayContaining([
                `${SITE}/reglas-de-ortografia/signos-de-puntuacion/`,
                `${SITE}/en/spelling-rules/punctuation/`,
            ]),
        );
        expect(urls).not.toContain(`${SITE}/reglas-de-ortografia/deletreo/`);
        expect(urls).not.toContain(`${SITE}/en/spelling-rules/spelling/`);
    });

    it('gives each of the 17 paired pages the same es, en and x-default alternates', () => {
        expect(enUrls).toHaveLength(17);
        enUrls.forEach((enUrl) => {
            const languages = languagesOf(enUrl) as Record<string, string>;
            expect(Object.keys(languages).sort()).toEqual(['en', 'es', 'x-default']);
            expect(languages.en).toBe(enUrl);
            expect(languages['x-default']).toBe(languages.es);
            expect(languagesOf(languages.es)).toEqual(languages);
        });
    });

    it('gives the es-only games no en alternate and no en entry', () => {
        ES_ONLY_URLS.forEach((url) => {
            expect(languagesOf(url)).toEqual({ es: url, 'x-default': url });
        });
    });
});
