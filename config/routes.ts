import { ContentRoutes } from '@config/translations/Content';
import { GamesRoutes } from '@config/translations/Games';

// Page paths per locale, built from the route tables. Client-safe: no SEO copy, no React. See ops/docs/seo.md.

/** Content and game routes of a locale (same route merge as WordsContext). */
export const routesOf = (locale: string): Record<string, string> => ({
    ...ContentRoutes[locale],
    ...GamesRoutes[locale],
});

const withTrailingSlash = (path: string): string => (path.endsWith('/') ? path : `${path}/`);

/** The page's route with exactly one trailing slash, e.g. /juegos/crucigramas/. */
export const pagePath = (pageId: string, locale: string): string => {
    const route = routesOf(locale)[pageId];
    if (!route) throw new Error(`No route for ${pageId} (${locale})`);
    return withTrailingSlash(route);
};

/** An ES-only page (game) has its en route equal to its es one. */
export const isEsOnly = (pageId: string): boolean => pagePath(pageId, 'en') === pagePath(pageId, 'es');

/** Relative hreflang alternates of a page: es, en (unless ES-only) and x-default = es. */
export const pageAlternates = (pageId: string): Record<string, string> => {
    const es = pagePath(pageId, 'es');
    const languages: Record<string, string> = { es };
    if (!isEsOnly(pageId)) languages.en = pagePath(pageId, 'en');
    languages['x-default'] = es;
    return languages;
};

/** Every indexable page, es before en; an ES-only page has no en entry. */
export const INDEXABLE_PAGES: { pageId: string; path: string }[] = Object.keys(routesOf('es')).flatMap(
    (pageId) => [
        { pageId, path: pagePath(pageId, 'es') },
        ...(isEsOnly(pageId) ? [] : [{ pageId, path: pagePath(pageId, 'en') }]),
    ],
);

/** Routes that start with /en/ or are exactly /en are English; everything else is Spanish. */
export const localeFromPath = (pathname: string | null): string => {
    if (!pathname) return 'es';
    return pathname === '/en' || pathname.startsWith('/en/') ? 'en' : 'es';
};

/**
 * The same page in the other language: an ES-only page links to the en games index, an unknown path to the other
 * language's home.
 */
export const otherLanguageHref = (pathname: string): { locale: string; href: string } => {
    const path = withTrailingSlash(pathname);
    const current = localeFromPath(pathname);
    const locale = current === 'en' ? 'es' : 'en';
    const pageId = Object.keys(routesOf(current)).find((id) => pagePath(id, current) === path);

    if (!pageId) return { locale, href: pagePath('home', locale) };
    if (isEsOnly(pageId)) return { locale, href: pagePath('games', 'en') };
    return { locale, href: pagePath(pageId, locale) };
};
